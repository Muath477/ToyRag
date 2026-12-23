import asyncio
import json
import os

from app.child_environment import make_child_environment

PROTOCOL_VERSION = "2025-03-26"
ANSWER_WAIT_SECONDS = 60
LINE_LIMIT = 16 * 1024 * 1024
SERVER_STOPPED = "السيرفر وقف فجأة. جرّب مرة ثانية."


class McpClientError(Exception):
    pass


class McpClient:
    def __init__(self, process):
        self.process = process
        self.last_request_id = 0
        self.lock = asyncio.Lock()

    def is_running(self):
        return self.process.returncode is None

    async def send(self, message):
        line = json.dumps(message, ensure_ascii=False) + "\n"
        try:
            self.process.stdin.write(line.encode("utf-8"))
            await self.process.stdin.drain()
        except (ConnectionError, RuntimeError):
            raise McpClientError(SERVER_STOPPED)

    async def read_answer(self, request_id):
        while True:
            line = await self.process.stdout.readline()
            if not line:
                raise McpClientError(SERVER_STOPPED)
            try:
                message = json.loads(line)
            except ValueError:
                continue
            if isinstance(message, dict) and message.get("id") == request_id and "method" not in message:
                return message

    async def request(self, method, params):
        async with self.lock:
            self.last_request_id += 1
            request_id = self.last_request_id
            await self.send({"jsonrpc": "2.0", "id": request_id, "method": method, "params": params})
            try:
                answer = await asyncio.wait_for(self.read_answer(request_id), ANSWER_WAIT_SECONDS)
            except asyncio.TimeoutError:
                raise McpClientError("السيرفر تأخر وما رد. جرّب بعد دقيقة.")
        if "error" in answer:
            raise McpClientError(answer["error"].get("message", "MCP error"))
        return answer.get("result", {})

    async def call_tool(self, tool_name, arguments):
        result = await self.request("tools/call", {"name": tool_name, "arguments": arguments})
        parts = result.get("content", [])
        text = "".join(part.get("text", "") for part in parts if part.get("type") == "text")
        if result.get("isError"):
            raise McpClientError(text or f"{tool_name} failed")
        return text

    async def stop(self):
        if self.is_running():
            self.process.terminate()
            try:
                await asyncio.wait_for(self.process.wait(), 5)
            except asyncio.TimeoutError:
                self.process.kill()
                await self.process.wait()


def make_server_environment(environment):
    server_environment = make_child_environment()
    for name, value in (environment or {}).items():
        if os.environ.get(name) != value:
            server_environment[name] = value
    return server_environment


async def start_mcp_client(command, args, folder, environment):
    process = await asyncio.create_subprocess_exec(
        command, *args, cwd=folder, env=make_server_environment(environment), limit=LINE_LIMIT,
        stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.DEVNULL,
    )
    client = McpClient(process)
    hello = {"protocolVersion": PROTOCOL_VERSION, "capabilities": {}, "clientInfo": {"name": "toyrag", "version": "1"}}
    try:
        await client.request("initialize", hello)
        await client.send({"jsonrpc": "2.0", "method": "notifications/initialized"})
    except (McpClientError, asyncio.CancelledError):
        await client.stop()
        raise
    return client
