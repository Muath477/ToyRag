def make_provider(label, key_name, models_url, key_style="bearer", popular=False):
    return {
        "label": label,
        "key_name": key_name,
        "models_url": models_url,
        "key_style": key_style,
        "popular": popular,
        "chat_url": "",
    }


def make_compatible_provider(label, key_name, base_url, models_url="default", popular=False):
    provider = make_provider(label, key_name, f"{base_url}/models" if models_url == "default" else models_url)
    provider["popular"] = popular
    provider["chat_url"] = f"{base_url}/chat/completions"
    return provider


GOOGLE_MODELS = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000"

PROVIDERS = {
    "openai": make_provider("OpenAI", "OPENAI_API_KEY", "https://api.openai.com/v1/models", popular=True),
    "anthropic": make_provider("Anthropic", "ANTHROPIC_API_KEY", "https://api.anthropic.com/v1/models?limit=1000", "anthropic", True),
    "google": make_provider("Google Gemini", "GOOGLE_API_KEY", GOOGLE_MODELS, "google", True),
    "openrouter": make_provider("OpenRouter", "OPENROUTER_API_KEY", "https://openrouter.ai/api/v1/models", popular=True),
    "xai": make_provider("xAI Grok", "XAI_API_KEY", "https://api.x.ai/v1/models", popular=True),
    "custom_deepseek": make_provider("DeepSeek", "DEEPSEEK_API_KEY", "https://api.deepseek.com/models", popular=True),
    "toyrag_qwen": make_compatible_provider("Qwen (Alibaba)", "DASHSCOPE_API_KEY", "https://dashscope-intl.aliyuncs.com/compatible-mode/v1", popular=True),
    "toyrag_moonshot": make_compatible_provider("Kimi (Moonshot)", "MOONSHOT_API_KEY", "https://api.moonshot.ai/v1", popular=True),
    "mistral": make_provider("Mistral AI", "MISTRAL_API_KEY", "https://api.mistral.ai/v1/models"),
    "groq": make_provider("Groq", "GROQ_API_KEY", "https://api.groq.com/openai/v1/models"),
    "together": make_provider("Together AI", "TOGETHER_API_KEY", "https://api.together.xyz/v1/models"),
    "cerebras": make_provider("Cerebras", "CEREBRAS_API_KEY", "https://api.cerebras.ai/v1/models"),
    "toyrag_zai": make_compatible_provider("Z.ai GLM", "ZAI_API_KEY", "https://api.z.ai/api/paas/v4"),
    "toyrag_minimax": make_compatible_provider("MiniMax", "MINIMAX_API_KEY", "https://api.minimax.io/v1"),
    "toyrag_perplexity": make_compatible_provider("Perplexity", "PERPLEXITY_API_KEY", "https://api.perplexity.ai", ""),
    "toyrag_cohere": make_compatible_provider("Cohere", "COHERE_API_KEY", "https://api.cohere.ai/compatibility/v1", "https://api.cohere.com/v1/models?endpoint=chat"),
    "toyrag_fireworks": make_compatible_provider("Fireworks AI", "FIREWORKS_API_KEY", "https://api.fireworks.ai/inference/v1"),
    "toyrag_deepinfra": make_compatible_provider("DeepInfra", "DEEPINFRA_API_KEY", "https://api.deepinfra.com/v1/openai"),
    "toyrag_sambanova": make_compatible_provider("SambaNova", "SAMBANOVA_API_KEY", "https://api.sambanova.ai/v1"),
    "toyrag_hyperbolic": make_compatible_provider("Hyperbolic", "HYPERBOLIC_API_KEY", "https://api.hyperbolic.xyz/v1"),
    "toyrag_nvidia": make_compatible_provider("NVIDIA NIM", "NVIDIA_API_KEY", "https://integrate.api.nvidia.com/v1"),
    "toyrag_huggingface": make_compatible_provider("Hugging Face", "HF_TOKEN", "https://router.huggingface.co/v1"),
    "toyrag_github": make_compatible_provider("GitHub Models", "GITHUB_MODELS_TOKEN", "https://models.github.ai/inference", "https://models.github.ai/catalog/models"),
    "toyrag_siliconflow": make_compatible_provider("SiliconFlow", "SILICONFLOW_API_KEY", "https://api.siliconflow.com/v1"),
    "toyrag_venice": make_compatible_provider("Venice AI", "VENICE_API_KEY", "https://api.venice.ai/api/v1"),
}
