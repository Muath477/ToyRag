import asyncio

from fastapi import APIRouter, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app import settings
from app.chat_files import chat_files_collection
from app.file_readers import FileReadError, read_file_text
from app.knowledge_collections import CollectionError, add_collection, delete_collection, list_collections
from app.knowledge_files import add_file, delete_file, list_files
from app.knowledge_search import find_chunks
from app.memory_routes import find_account
from app.react_pages import react_page

knowledge_router = APIRouter()
MAX_FILE_SIZE = 10 * 1024 * 1024
UPLOAD_PIECE_SIZE = 1024 * 1024
SEARCH_RESULTS = 8


class CollectionForm(BaseModel):
    name: str


async def read_small_upload(upload_file):
    pieces = []
    total_size = 0
    while piece := await upload_file.read(UPLOAD_PIECE_SIZE):
        total_size += len(piece)
        if total_size > MAX_FILE_SIZE:
            raise FileReadError("الملف أكبر من 10 ميقا.")
        pieces.append(piece)
    return b"".join(pieces)


@knowledge_router.get("/knowledge")
def knowledge_page():
    return react_page()


@knowledge_router.get("/api/collections")
def get_collections(request: Request):
    return list_collections(settings.KNOWLEDGE_FILE, find_account(request.cookies))


@knowledge_router.post("/api/collections")
def post_collection(request: Request, form: CollectionForm):
    try:
        return add_collection(settings.KNOWLEDGE_FILE, find_account(request.cookies), form.name)
    except CollectionError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@knowledge_router.delete("/api/collections/{collection_id}")
def remove_collection(request: Request, collection_id: int):
    if not delete_collection(settings.KNOWLEDGE_FILE, find_account(request.cookies), collection_id):
        raise HTTPException(status_code=404, detail="المجموعة مو موجودة.")
    return {"deleted": collection_id}


@knowledge_router.get("/api/collections/{collection_id}/files")
def get_files(request: Request, collection_id: int):
    try:
        return list_files(settings.KNOWLEDGE_FILE, find_account(request.cookies), collection_id)
    except CollectionError as problem:
        raise HTTPException(status_code=404, detail=str(problem))


def save_upload(account, collection_id, name, file_bytes):
    upload = {"name": name, "text": read_file_text(name, file_bytes), "size": len(file_bytes)}
    return add_file(settings.KNOWLEDGE_FILE, account, collection_id, upload)


@knowledge_router.post("/api/chat-files")
async def upload_chat_file(request: Request, file: UploadFile):
    account = find_account(request.cookies)
    collection_id = await asyncio.to_thread(chat_files_collection, account)
    return await upload_file(request, collection_id, file)


@knowledge_router.post("/api/collections/{collection_id}/files")
async def upload_file(request: Request, collection_id: int, file: UploadFile):
    account = find_account(request.cookies)
    try:
        file_bytes = await read_small_upload(file)
        saved, is_new = await asyncio.to_thread(
            save_upload, account, collection_id, file.filename or "ملف", file_bytes
        )
    except FileReadError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    except CollectionError as problem:
        raise HTTPException(status_code=404, detail=str(problem))
    return JSONResponse(saved, status_code=202 if is_new else 200)


@knowledge_router.delete("/api/files/{file_id}")
def remove_file(request: Request, file_id: int):
    if not delete_file(settings.KNOWLEDGE_FILE, find_account(request.cookies), file_id):
        raise HTTPException(status_code=404, detail="الملف مو موجود.")
    return {"deleted": file_id}


@knowledge_router.get("/api/knowledge/search")
async def search(request: Request, q: str = ""):
    if not q.strip():
        return []
    chunks = await find_chunks(find_account(request.cookies), q)
    return [{"chunkId": chunk["id"], "title": chunk["title"], "kind": chunk["kind"], "text": chunk["text"]}
            for chunk in chunks[:SEARCH_RESULTS]]
