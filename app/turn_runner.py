import asyncio

from fastapi import WebSocketDisconnect

from app.client_messages import is_saved_chat_id, read_client_message, receive_client_text
from app.permission_wait import PAGE_CLOSED
from app.running_turns import answer_running, end_running, stop_running
from app.unfinished_turn import LEFT_PERMISSION_TEXT, STOPPED_BY_USER_TEXT, keep_unfinished_turn


class TurnRunner:
    def __init__(self, connection, websocket, route_message):
        self.connection = connection
        self.websocket = websocket
        self.route_message = route_message
        self.turn = None
        self.stopping = False
        connection.stop_turn = self.stop_turn

    async def read_messages(self):
        try:
            while True:
                message_text = await receive_client_text(self.websocket)
                message = read_client_message(message_text)
                self.take_message(message, message_text)
        except (WebSocketDisconnect, RuntimeError):
            pass
        finally:
            self.connection.inbox.put_nowait(PAGE_CLOSED)

    def take_message(self, message, message_text):
        kind = message.get("type") if message else ""
        if kind == "stop":
            self.stop_from_page(message)
        elif kind == "permission_answer" and not self.is_busy() and is_saved_chat_id(message.get("chatId")):
            answer_running(message["chatId"], self.connection.account, message_text)
        else:
            self.connection.inbox.put_nowait(message_text)

    def is_busy(self):
        return self.turn is not None and not self.turn.done()

    def stop_from_page(self, message):
        if self.is_busy():
            self.stop_turn()
        elif is_saved_chat_id(message.get("chatId")):
            stop_running(message["chatId"], self.connection.account)

    def stop_turn(self):
        if self.is_busy():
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
        except WebSocketDisconnect:
            keep_unfinished_turn(self.connection, LEFT_PERMISSION_TEXT)
            raise
        finally:
            end_running(self.connection)
            self.stopping = False
            keep_unfinished_turn(self.connection)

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
