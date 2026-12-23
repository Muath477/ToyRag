import os


def read_setting(name, default):
    value = os.environ.get(name, "").strip()
    if value == "":
        return default
    return value


def clean_ollama_url(ollama_url):
    if "://" not in ollama_url:
        ollama_url = "http://" + ollama_url
    return ollama_url.rstrip("/")


OLLAMA_URL = clean_ollama_url(read_setting("OLLAMA_HOST", "http://localhost:11434"))
GOOSE_COMMAND = read_setting("TOYRAG_GOOSE_COMMAND", "goose")
HERMES_COMMAND = read_setting("TOYRAG_HERMES_COMMAND", "hermes-acp")
GOOSE_MODE = read_setting("TOYRAG_GOOSE_MODE", "approve")
GOOSE_PROVIDERS_FOLDER = read_setting(
    "TOYRAG_GOOSE_PROVIDERS_FOLDER", os.path.expanduser("~/.config/goose/custom_providers")
)
SKILLS_FOLDER = read_setting("TOYRAG_SKILLS_FOLDER", "skills")
AGENTS_FOLDER = read_setting("TOYRAG_AGENTS_FOLDER", "agents")
DATA_FOLDER = read_setting("TOYRAG_DATA_FOLDER", "data")
PLUGINS_FOLDER = os.path.join(DATA_FOLDER, "plugins")
HISTORY_FILE = os.path.join(DATA_FOLDER, "chats.db")
MEMORY_FILE = os.path.join(DATA_FOLDER, "memory.db")
KNOWLEDGE_FILE = os.path.join(DATA_FOLDER, "knowledge.db")
MCP_SERVERS_FILE = os.path.join(DATA_FOLDER, "mcp-servers.json")
API_KEYS_FILE = os.path.join(DATA_FOLDER, "api-keys.json")
MY_AGENTS_FOLDER = os.path.join(DATA_FOLDER, "agents")
WORKFLOWS_FOLDER = read_setting("TOYRAG_WORKFLOWS_FOLDER", "workflows")
MY_WORKFLOWS_FOLDER = os.path.join(DATA_FOLDER, "workflows")
WORK_FOLDER = read_setting("TOYRAG_WORK_FOLDER", os.getcwd())
HOST_FOLDER = read_setting("TOYRAG_HOST_FOLDER", WORK_FOLDER)
BROWSER_MCP_URL = read_setting("TOYRAG_BROWSER_MCP_URL", "http://localhost:8931/mcp")
API_MODELS = read_setting("TOYRAG_API_MODELS", "")
OLLAMA_CONTEXT = read_setting("TOYRAG_OLLAMA_CONTEXT", "16384")
PROJECT_FOLDER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB_FOLDER = os.path.join(PROJECT_FOLDER, "web")
FRONTEND_FOLDER = os.path.join(PROJECT_FOLDER, "frontend", "dist")
GOOSE_CONFIG_FILE = read_setting("TOYRAG_GOOSE_CONFIG", os.path.join(PROJECT_FOLDER, "goose-config.yaml"))
GOOSE_GUEST_CONFIG_FILE = read_setting("TOYRAG_GOOSE_GUEST_CONFIG", os.path.join(PROJECT_FOLDER, "goose-guest-config.yaml"))
LOCAL_THINKING = read_setting("TOYRAG_LOCAL_THINKING", "none")
LOCAL_MAX_BILLIONS = float(read_setting("TOYRAG_LOCAL_MAX_BILLIONS", "4.5"))
USERS_FILE = os.path.join(DATA_FOLDER, "users.db")
ALLOWED_HOSTS = read_setting("TOYRAG_ALLOWED_HOSTS", "")
LOGIN_ON = read_setting("TOYRAG_LOGIN", "on").lower() != "off"
FLASH_MEMORY_ON = read_setting("TOYRAG_FLASH_MEMORY", "on").lower() != "off"
GOOGLE_CLIENT_ID = read_setting("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = read_setting("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = read_setting("GOOGLE_REDIRECT_URI", "http://localhost:8000/api/auth/google/callback")
WHATSAPP_FOLDER = os.path.join(DATA_FOLDER, "whatsapp")
WHATSAPP_SERVER_FOLDER = read_setting("TOYRAG_WHATSAPP_SERVER", "/opt/whatsapp-mcp")
WHATSAPP_CHECK_SECONDS = int(read_setting("TOYRAG_WHATSAPP_CHECK_SECONDS", "60"))
TOYRAG_ADDRESS = read_setting("TOYRAG_ADDRESS", "http://127.0.0.1:8000")
EMBED_MODEL = read_setting("TOYRAG_EMBED_MODEL", "qwen3-embedding:0.6b")
EMBED_DIMENSIONS = int(read_setting("TOYRAG_EMBED_DIMENSIONS", "1024"))
