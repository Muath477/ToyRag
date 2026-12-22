import os

from app import settings

FILE_LIMIT = 20_000
SKIPPED_FOLDERS = {"node_modules", "venv", "__pycache__"}


def is_hidden(name):
    return name.startswith(".") or name in SKIPPED_FOLDERS


def is_skipped_folder(parent, name):
    is_data = os.path.realpath(os.path.join(parent, name)) == os.path.realpath(settings.DATA_FOLDER)
    return is_hidden(name) or is_data


def read_file_mark(file_path):
    try:
        details = os.stat(file_path)
    except OSError:
        return None
    return details.st_mtime_ns, details.st_size


def read_work_files():
    marks = {}
    for parent, folder_names, file_names in os.walk(settings.WORK_FOLDER):
        folder_names[:] = [name for name in folder_names if not is_skipped_folder(parent, name)]
        for file_name in filter(lambda name: not is_hidden(name), file_names):
            file_path = os.path.join(parent, file_name)
            marks[os.path.relpath(file_path, settings.WORK_FOLDER)] = read_file_mark(file_path)
        if len(marks) > FILE_LIMIT:
            return None
    return marks


def changed_files(before, after):
    changed = [name for name, mark in after.items() if mark and before.get(name) != mark]
    return sorted(changed)


def find_work_file(name):
    work_folder = os.path.realpath(settings.WORK_FOLDER)
    try:
        file_path = os.path.realpath(os.path.join(work_folder, name))
    except ValueError:
        return None
    data_folder = os.path.realpath(settings.DATA_FOLDER)
    if os.path.commonpath([work_folder, file_path]) != work_folder:
        return None
    if any(is_hidden(part) for part in os.path.relpath(file_path, work_folder).split(os.sep)):
        return None
    if os.path.commonpath([data_folder, file_path]) == data_folder:
        return None
    return file_path if os.path.isfile(file_path) else None
