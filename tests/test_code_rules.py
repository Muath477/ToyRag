import ast
import io
import os
import re
import tokenize
from pathlib import Path

ROOT = Path(os.environ.get("TOYRAG_ROOT", Path(__file__).resolve().parents[1]))
SCRIPT_FILES = ["web/*.js", "frontend/src/**/*.ts", "frontend/src/**/*.tsx", "frontend/*.ts"]
MARKUP_FILES = ["web/*.html", "web/styles/*.css", "frontend/index.html", "frontend/src/**/*.css"]
CODE_FILES = ["app/*.py", "tests/*.py"] + SCRIPT_FILES + MARKUP_FILES
JS_FUNCTION_START = re.compile(r"^(export )?(default )?(async )?function |^(export )?const \w+ = (async )?\(.*\) =>\s*\{\s*$|^[\w.]+\.addEventListener\(.*\{\s*$")
HTML_SINK = re.compile(r"\.(innerHTML|outerHTML)\s*[+]?=(?!\s*\"\"\s*;)|insertAdjacentHTML|document\.write|dangerouslySetInnerHTML")


def code_files(patterns=CODE_FILES):
    return [path for pattern in patterns for path in sorted(ROOT.glob(pattern))]


def test_no_file_over_120_lines():
    long_files = [f"{p.name}: {len(p.read_text().splitlines())}" for p in code_files()
                  if len(p.read_text().splitlines()) > 120]
    assert not long_files, f"files over 120 lines: {long_files}"


def test_no_python_function_over_20_lines():
    long_functions = []
    for path in code_files(["app/*.py"]):
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                size = node.end_lineno - node.lineno + 1
                if size > 20:
                    long_functions.append(f"{path.name}:{node.name} {size}")
    assert not long_functions, f"functions over 20 lines: {long_functions}"


def js_function_sizes(lines):
    start = None
    for number, line in enumerate(lines):
        if start is None and JS_FUNCTION_START.match(line):
            start = number
        elif start is not None and line.startswith("}"):
            yield lines[start].strip(), number - start + 1
            start = None


def test_no_js_function_over_20_lines():
    long_functions = [f"{p.name}: {head} {size}" for p in code_files(SCRIPT_FILES)
                      for head, size in js_function_sizes(p.read_text().splitlines()) if size > 20]
    assert not long_functions, f"JS functions over 20 lines: {long_functions}"


def test_no_comments_in_code():
    found = []
    for path in code_files(["app/*.py", "tests/*.py"]):
        tokens = tokenize.generate_tokens(io.StringIO(path.read_text()).readline)
        found += [f"{path.name}:{t.start[0]}" for t in tokens if t.type == tokenize.COMMENT]
    for path in code_files(SCRIPT_FILES + MARKUP_FILES):
        for number, line in enumerate(path.read_text().splitlines(), 1):
            if re.match(r"\s*(//|/\*|<!--)", line):
                found.append(f"{path.name}:{number}")
    assert not found, f"comments found: {found}"


def test_no_html_built_from_variables_in_web_js():
    sinks = [f"{p.name}:{n}" for p in code_files(SCRIPT_FILES)
             for n, line in enumerate(p.read_text().splitlines(), 1) if HTML_SINK.search(line)]
    assert not sinks, f"innerHTML may only be set to \"\"; use textContent/createElement: {sinks}"
