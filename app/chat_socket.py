import json

from fastapi import WebSocket, WebSocketDisconnect

from app import settings
from app.goose_chat import GooseError, start_goose_chat
from app.model_choices import find_model, list_all_models
from app.skill_library import add_skill_to_prompt, load_skill_instructions


def build_prompt(user_text, skill_name):
    if not skill_name:
        return user_text
    skills_folder = settings.SKILLS_FOLDER
    instructions = load_skill_instructions(skills_folder, settings.PLUGINS_FOLDER, skill_name)
    if instructions is None:
        return user_text
    return add_skill_to_prompt(skill_name, instructions, user_text)


class ChatConnection:
    def __init__(self, websocket):
        self.websocket = websocket
        self.chat = None
        self.model_id = None

    async def use_model(self, model):
        if self.chat is not None and self.model_id == model["id"]:
            return
        await self.close()
        self.chat = await start_goose_chat(settings.GOOSE_COMMAND, model, settings.WORK_FOLDER)
        self.model_id = model["id"]

    async def close(self):
        if self.chat is not None:
            await self.chat.stop()
        self.chat = None
        self.model_id = None

    async def send_text(self, text):
        await self.websocket.send_json({"type": "text", "text": text})

    async def send_error(self, text):
        await self.websocket.send_json({"type": "error", "text": text})

    async def answer(self, message):
        prompt_text = build_prompt(message.get("text", ""), message.get("skill"))
        await self.chat.ask(prompt_text, self.send_text)
        await self.websocket.send_json({"type": "done"})

    async def handle_message(self, message):
        if not isinstance(message, dict):
            await self.send_error("message must be a JSON object")
            return
        models = await list_all_models(settings.OLLAMA_URL, settings.API_MODELS)
        model = find_model(models, message.get("modelId"))
        if model is None:
            await self.send_error("model not found")
            return
        try:
            await self.use_model(model)
            await self.answer(message)
        except (GooseError, OSError, ValueError, KeyError, TypeError) as problem:
            await self.close()
            await self.send_error(str(problem))


def read_client_message(message_text):
    try:
        return json.loads(message_text)
    except ValueError:
        return None


async def run_chat_socket(websocket: WebSocket):
    await websocket.accept()
    connection = ChatConnection(websocket)
    try:
        while True:
            message_text = await websocket.receive_text()
            await connection.handle_message(read_client_message(message_text))
    except WebSocketDisconnect:
        pass
    finally:
        await connection.close()
