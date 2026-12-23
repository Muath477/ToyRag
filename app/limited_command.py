import subprocess
import threading
import time
from pathlib import Path
from tempfile import TemporaryDirectory

from app.file_read_error import FileReadError

COMMAND_SECONDS = 30
TEXT_LIMIT = 10 * 1024 * 1024
SLOW_FILE_TEXT = "الملف ثقيل وما خلصت قراءته. قسّمه لملفات أصغر وارفعها."
LONG_FILE_TEXT = "نص الملف أكبر من 10 ميقا. قسّمه لملفات أصغر وارفعها."


def read_command_output(process):
    alarm = threading.Timer(COMMAND_SECONDS, process.kill)
    started = time.monotonic()
    alarm.start()
    try:
        with process:
            text_bytes = process.stdout.read(TEXT_LIMIT + 1)
            if len(text_bytes) > TEXT_LIMIT:
                process.kill()
                raise FileReadError(LONG_FILE_TEXT)
    finally:
        alarm.cancel()
    if process.returncode != 0 and time.monotonic() - started >= COMMAND_SECONDS:
        raise FileReadError(SLOW_FILE_TEXT)
    return text_bytes.decode("utf-8", errors="replace")


def read_file_with_command(command_start, command_end, file_bytes):
    with TemporaryDirectory() as folder:
        file_path = Path(folder) / "upload"
        file_path.write_bytes(file_bytes)
        command = [*command_start, str(file_path), *command_end]
        process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        text = read_command_output(process)
    return text, process.returncode == 0
