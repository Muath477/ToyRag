from fastapi import WebSocketDisconnect

from app.login_gate import needs_login

LOGIN_NEEDED_CODE = 4401


class SignedInReader:
    def __init__(self, websocket):
        self.websocket = websocket

    async def receive_text(self):
        message_text = await self.websocket.receive_text()
        if needs_login(self.websocket.cookies):
            await self.websocket.close(code=LOGIN_NEEDED_CODE)
            raise WebSocketDisconnect(LOGIN_NEEDED_CODE)
        return message_text
