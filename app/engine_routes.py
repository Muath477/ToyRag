from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.engine_choice import EngineError, engine_state, save_engine

engine_router = APIRouter()


class EngineForm(BaseModel):
    engine: str


@engine_router.get("/api/engine")
def get_engine():
    return engine_state()


@engine_router.put("/api/engine")
def put_engine(form: EngineForm):
    try:
        save_engine(form.engine.strip())
    except EngineError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return engine_state()
