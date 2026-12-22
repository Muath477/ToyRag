import asyncio

from fastapi import WebSocketDisconnect

from app.chat_connection import PAGE_CLOSED
from app.client_messages import read_client_message, receive_client_text
from app.unfinished_turn import STOPPED_BY_USER_TEXT, keep_unfinished_turn


class TurnRunner:
    def __init__(self, connection, websocket, route_message):
        self.connection = connection
        self.websocket = websocket
        self.route_message = route_message
        self.turn = None
        self.stopping = False

    async def read_messages(self):
        try:
            while True:
                message_text = await receive_client_text(self.websocket)
                message = read_client_message(message_text)
                if message and message.get("type") == "stop":
                    self.stop_turn()
                else:
                    self.connection.inbox.put_nowait(message_text)
        except (WebSocketDisconnect, RuntimeError):
            pass
        finally:
            self.connection.inbox.put_nowait(PAGE_CLOSED)

    def stop_turn(self):
        if self.turn is not None and not self.turn.done():
            self.stopping = True
            self.turn.cancel()

    async def run_turn(self, message_text):
        self.turn = asyncio.create_task(self.route_message(self.connection, message_text))
        try:
            await self.turn
        except asyncio.CancelledError:
            if not self.stopping:
                self.turn.cancel()
                raise
            keep_unfinished_turn(self.connection, STOPPED_BY_USER_TEXT)
            await self.connection.close()
            await self.connection.send({"type": "stopped", "text": STOPPED_BY_USER_TEXT})
        finally:
            self.stopping = False

    async def run_turns(self):
        while True:
            message_text = await self.connection.inbox.get()
            if message_text is PAGE_CLOSED:
                return
            await self.run_turn(message_text)

    async def run(self):
        reader = asyncio.create_task(self.read_messages())
        try:
            await self.run_turns()
        finally:
            reader.cancel()
