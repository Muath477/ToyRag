import os

OLLAMA_URL = os.environ.get("OLLAMA_HOST", "http://localhost:11434")
GOOSE_COMMAND = os.environ.get("TOYRAG_GOOSE_COMMAND", "goose")
GOOSE_MODE = os.environ.get("TOYRAG_GOOSE_MODE", "approve")
SKILLS_FOLDER = os.environ.get("TOYRAG_SKILLS_FOLDER", "skills")
AGENTS_FOLDER = os.environ.get("TOYRAG_AGENTS_FOLDER", "agents")
DATA_FOLDER = os.environ.get("TOYRAG_DATA_FOLDER", "data")
PLUGINS_FOLDER = os.path.join(DATA_FOLDER, "plugins")
HISTORY_FILE = os.path.join(DATA_FOLDER, "chats.db")
MCP_SERVERS_FILE = os.path.join(DATA_FOLDER, "mcp-servers.json")
WORK_FOLDER = os.environ.get("TOYRAG_WORK_FOLDER", os.getcwd())
API_MODELS = os.environ.get("TOYRAG_API_MODELS", "")
WEB_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), "web")
