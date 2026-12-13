def make_provider(label, key_name, models_url, key_style="bearer", popular=False):
    return {
        "label": label,
        "key_name": key_name,
        "models_url": models_url,
        "key_style": key_style,
        "popular": popular,
    }


PROVIDERS = {
    "openai": make_provider("OpenAI", "OPENAI_API_KEY", "https://api.openai.com/v1/models", popular=True),
    "anthropic": make_provider(
        "Anthropic", "ANTHROPIC_API_KEY", "https://api.anthropic.com/v1/models?limit=1000", "anthropic", True
    ),
    "google": make_provider(
        "Google Gemini",
        "GOOGLE_API_KEY",
        "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000",
        "google",
        True,
    ),
    "openrouter": make_provider("OpenRouter", "OPENROUTER_API_KEY", "https://openrouter.ai/api/v1/models", popular=True),
    "xai": make_provider("xAI Grok", "XAI_API_KEY", "https://api.x.ai/v1/models", popular=True),
    "custom_deepseek": make_provider("DeepSeek", "DEEPSEEK_API_KEY", "https://api.deepseek.com/models", popular=True),
    "mistral": make_provider("Mistral AI", "MISTRAL_API_KEY", "https://api.mistral.ai/v1/models"),
    "groq": make_provider("Groq", "GROQ_API_KEY", "https://api.groq.com/openai/v1/models"),
    "together": make_provider("Together AI", "TOGETHER_API_KEY", "https://api.together.xyz/v1/models"),
    "cerebras": make_provider("Cerebras", "CEREBRAS_API_KEY", "https://api.cerebras.ai/v1/models"),
}
