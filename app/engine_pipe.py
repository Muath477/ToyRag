import json

from app.goose_updates import read_json_line

GOOSE_STOPPED = "توقف المحرّك قبل أن يكمل الرد"


class GooseError(Exception):
    pass


class EnginePipe:
    def __init__(self, process):
        self.process = process

    def is_running(self):
        return self.process.returncode is None

    async def send(self, message):
        line = json.dumps(message, ensure_ascii=False) + "\n"
        try:
            self.process.stdin.write(line.encode("utf-8"))
            await self.process.stdin.drain()
        except (ConnectionError, RuntimeError):
            raise GooseError(GOOSE_STOPPED)

    async def read_message(self):
        while True:
            line = await self.process.stdout.readline()
            if not line:
                raise GooseError(GOOSE_STOPPED)
            message = read_json_line(line)
            if message is not None:
                return message
