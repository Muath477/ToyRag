import os

OLLAMA_URL = os.environ.get("OLLAMA_HOST", "http://localhost:11434")
GOOSE_COMMAND = os.environ.get("TOYRAG_GOOSE_COMMAND", "goose")
SKILLS_FOLDER = os.environ.get("TOYRAG_SKILLS_FOLDER", "skills")
PLUGINS_FOLDER = os.environ.get("TOYRAG_PLUGINS_FOLDER", "data/plugins")
WORK_FOLDER = os.environ.get("TOYRAG_WORK_FOLDER", os.getcwd())
API_MODELS = os.environ.get("TOYRAG_API_MODELS", "")
WEB_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), "web")
