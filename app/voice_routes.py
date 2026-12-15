from fastapi import APIRouter, Form, HTTPException, UploadFile

from app.goose_chat import GooseError
from app.mcp_client import McpClientError
from app.model_choices import find_model, list_chat_models
from app.voice_polish import tidy_voice_text
from app.voice_typing import MAX_VOICE_BYTES, VoiceError, voice_to_text

voice_router = APIRouter()
VOICE_PIECE_SIZE = 1024 * 1024
TIDY_PROBLEMS = (GooseError, McpClientError, OSError)


async def read_voice_bytes(voice_file):
    pieces = []
    total_size = 0
    while piece := await voice_file.read(VOICE_PIECE_SIZE):
        total_size += len(piece)
        if total_size > MAX_VOICE_BYTES:
            raise VoiceError("التسجيل أطول من اللازم")
        pieces.append(piece)
    return b"".join(pieces)


async def write_it_nicely(model_id, raw_text):
    if not model_id:
        return raw_text
    model = find_model(await list_chat_models(), model_id)
    try:
        return await tidy_voice_text(model, raw_text)
    except TIDY_PROBLEMS:
        return raw_text


@voice_router.post("/api/voice")
async def type_out_voice(voice: UploadFile, modelId: str = Form("")):
    try:
        audio_bytes = await read_voice_bytes(voice)
        raw_text = await voice_to_text(voice.filename or "voice.webm", audio_bytes)
    except VoiceError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"raw": raw_text, "text": await write_it_nicely(modelId, raw_text)}
