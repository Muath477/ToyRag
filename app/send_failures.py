from starlette.websockets import WebSocketDisconnect

SEND_FAILURES = (WebSocketDisconnect, RuntimeError, ConnectionError)


async def send_or_forget(connection, message):
    if connection.reader_gone:
        return
    try:
        await connection.websocket.send_json(message)
    except SEND_FAILURES:
        connection.reader_gone = True
