"""OpenAI client utility module for live AI agent analysis and RAG embeddings."""

import structlog
from openai import AsyncOpenAI
from app.core.config import get_settings

logger = structlog.get_logger()
settings = get_settings()

_client: AsyncOpenAI | None = None


def get_openai_client() -> AsyncOpenAI | None:
    """Return a cached instance of the AsyncOpenAI client."""
    global _client
    if _client is not None:
        return _client

    provider = settings.LLM_PROVIDER.lower()
    if provider == "gemini":
        api_key_str = settings.GEMINI_API_KEY.get_secret_value()
        base_url = "https://generativelanguage.googleapis.com/v1beta/openai/"
    elif provider == "groq":
        api_key_str = settings.GROQ_API_KEY.get_secret_value()
        base_url = "https://api.groq.com/openai/v1"
    elif provider == "openrouter":
        api_key_str = settings.OPENROUTER_API_KEY.get_secret_value()
        base_url = "https://openrouter.ai/api/v1"
    else:
        api_key_str = settings.OPENAI_API_KEY.get_secret_value()
        base_url = None

    if not api_key_str or api_key_str.strip() == "":
        logger.warning(f"{provider}_client_missing_key", reason=f"API key is empty")
        return None

    try:
        timeout = 60.0 if provider == "gemini" else 30.0
        if base_url:
            _client = AsyncOpenAI(api_key=api_key_str, base_url=base_url, max_retries=0, timeout=timeout)
        else:
            _client = AsyncOpenAI(api_key=api_key_str, max_retries=0, timeout=timeout)
        logger.info(f"{provider}_client_initialized")
        return _client
    except Exception as e:
        logger.error(f"{provider}_client_initialization_failed", error=str(e))
        return None


async def generate_chat_completion(messages: list[dict], temperature: float = 0.2) -> str:
    """Generate a chat completion response from the configured LLM.

    Falls back to a warning response if the API call fails or the client is not configured.
    """
    client = get_openai_client()
    if not client:
        return _generate_dummy_chat_response(messages)

    provider = settings.LLM_PROVIDER.lower()
    if provider == "gemini":
        model_name = settings.GEMINI_CHAT_MODEL
    elif provider == "groq":
        model_name = "llama-3.1-8b-instant"
    elif provider == "openrouter":
        model_name = settings.OPENROUTER_MODEL
    else:
        model_name = "gpt-4o-mini"

    try:
        response = await client.chat.completions.create(
            model=model_name,
            messages=messages,  # type: ignore
            temperature=temperature,
        )
        return response.choices[0].message.content or ""
    except Exception as e:
        logger.error("llm_chat_completion_failed", error=str(e))
        return _generate_dummy_chat_response(messages, str(e))


def _generate_dummy_chat_response(messages: list[dict], error: str = "") -> str:
    """Generate a dummy chat response simulating a RAG response."""
    user_content = ""
    for m in messages:
        if m.get("role") == "user":
            user_content = str(m.get("content", ""))
    
    provider = settings.LLM_PROVIDER.upper()
    mock_reason = _get_mock_reason(error)
    if "Context:\n" in user_content and "Question: " in user_content:
        try:
            question = user_content.split("Question: ")[1].split("\n")[0]
        except Exception:
            question = "your query"
            
        return (f"**[MOCK MODE ACTIVE]** The {provider} service is unavailable ({mock_reason}). "
            "I can still provide a local simulation based on the available semantic search.\n\n"
                f"You asked: *{question}*\n\n"
                f"According to the Standard Operating Procedures, the warehouse follows strict guidelines to handle this safely and efficiently. "
            f"Please refer to the specific source documents listed below for the exact operational rules.")
    
    system_content = ""
    for m in messages:
        if m.get("role") == "system":
            system_content = str(m.get("content", ""))
            
    if "JSON array" in system_content:
        import json
        return json.dumps({
            "recommendations": [
                {
                    "type": "restock",
                    "title": "[MOCK] Autonomous Restock Initiated",
                    "description": "Mock mode recommendation generated due to API quota limits.",
                    "rationale": f"API is out of quota. Providing a simulated recommendation.",
                    "confidence_score": 0.85,
                    "requires_human_approval": False,
                    "estimated_impact": {"status": "mock_impact"},
                    "proposed_action": {"action": "mock_restock"}
                }
            ]
        })

    return f"**[MOCK MODE ACTIVE]** I am running in local mock mode because the {provider} service is unavailable ({mock_reason})."


def _get_mock_reason(error: str) -> str:
    """Return a concise, safe explanation for a local mock fallback."""
    if not error:
        return "no API key is configured"

    normalized_error = error.lower()
    if "429" in normalized_error or "quota" in normalized_error or "resource_exhausted" in normalized_error:
        return "API quota has been exceeded"
    if "401" in normalized_error or "403" in normalized_error or "api key" in normalized_error:
        return "API credentials are unavailable or invalid"
    return "the API request could not be completed"

async def generate_embeddings(texts: list[str]) -> list[list[float]] | None:
    """Generate vectors for the input texts."""
    client = get_openai_client()
    if not client:
        logger.warning("llm_embeddings_failed", reason="Client not configured")
        return _generate_dummy_embeddings(texts)

    provider = settings.LLM_PROVIDER.lower()
    if provider == "openrouter":
        logger.info("llm_embeddings_using_local_fallback", reason="OpenRouter chat provider does not provide the configured embedding model")
        return _generate_dummy_embeddings(texts)

    if provider == "gemini":
        model_name = settings.GEMINI_EMBEDDING_MODEL
    elif provider == "groq":
        model_name = "nomic-embed-text-v1_5"
    else:
        model_name = "text-embedding-3-small"

    try:
        response = await client.embeddings.create(
            model=model_name,
            input=texts,
        )
        return [data.embedding for data in response.data]
    except Exception as e:
        logger.error("llm_embeddings_failed", error=str(e))
        logger.info("falling_back_to_dummy_embeddings")
        return _generate_dummy_embeddings(texts)


def _generate_dummy_embeddings(texts: list[str]) -> list[list[float]]:
    """Generate deterministic pseudo-random embeddings as a fallback."""
    import hashlib
    import math
    results = []
    for text in texts:
        h = int(hashlib.md5(text.encode("utf-8")).hexdigest(), 16)
        vec = []
        for i in range(1536):
            val = math.sin(h + i)
            vec.append(val)
        # Normalize vector
        mag = math.sqrt(sum(x*x for x in vec))
        vec = [x/mag if mag > 0 else 0.0 for x in vec]
        results.append(vec)
    return results
