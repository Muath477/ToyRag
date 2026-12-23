from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app import settings
from app.account_memory import add_memory, delete_memory, list_memories
from app.knowledge_indexing import forget_memory, index_memory
from app.login_gate import signed_in_user

memory_router = APIRouter()


class MemoryForm(BaseModel):
    text: str


def find_account(cookies):
    user = signed_in_user(cookies)
    return user["email"] if user else ""


@memory_router.get("/api/memories")
def get_memories(request: Request):
    return list_memories(settings.MEMORY_FILE, find_account(request.cookies))


@memory_router.post("/api/memories")
def save_memory(form: MemoryForm, request: Request):
    account = find_account(request.cookies)
    try:
        memory = add_memory(settings.MEMORY_FILE, account, form.text)
    except ValueError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    index_memory(account, memory)
    return memory


@memory_router.delete("/api/memories/{memory_id}")
def remove_memory(memory_id: int, request: Request):
    account = find_account(request.cookies)
    forget_memory(account, memory_id)
    if not delete_memory(settings.MEMORY_FILE, account, memory_id):
        raise HTTPException(status_code=404, detail="ما لقيت هذي الذكرى. يمكن إنها محذوفة من قبل.")
    return {"deleted": memory_id}
