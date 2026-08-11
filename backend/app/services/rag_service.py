"""RAG search and question-answering service using OpenAI Embeddings and local vector storage."""

import json
import os
import math
import structlog
from app.services.llm_client import generate_embeddings, generate_chat_completion

logger = structlog.get_logger()

# Paths
SOPS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "sops")
EMBEDDINGS_CACHE_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "sop_embeddings.json")

# In-memory store for loaded embeddings
_embeddings_cache: list[dict] = []


def get_dot_product(v1: list[float], v2: list[float]) -> float:
    """Calculate dot product of two vectors."""
    return sum(x * y for x, y in zip(v1, v2))


def get_magnitude(v: list[float]) -> float:
    """Calculate magnitude of a vector."""
    return math.sqrt(sum(x * x for x in v))


def calculate_cosine_similarity(v1: list[float], v2: list[float]) -> float:
    """Calculate cosine similarity between two vectors."""
    mag1 = get_magnitude(v1)
    mag2 = get_magnitude(v2)
    if mag1 == 0 or mag2 == 0:
        return 0.0
    return get_dot_product(v1, v2) / (mag1 * mag2)


async def initialize_embeddings(force_refresh: bool = False) -> None:
    """Load SOP documents, generate vector embeddings, and save to local JSON cache."""
    global _embeddings_cache
    if not force_refresh and os.path.exists(EMBEDDINGS_CACHE_FILE):
        try:
            with open(EMBEDDINGS_CACHE_FILE, "r", encoding="utf-8") as f:
                _embeddings_cache = json.load(f)
            logger.info("rag_embeddings_loaded_from_cache", count=len(_embeddings_cache))
            return
        except Exception as e:
            logger.error("rag_embeddings_cache_load_failed", error=str(e))

    # Read all text files under sops directory
    if not os.path.exists(SOPS_DIR):
        os.makedirs(SOPS_DIR, exist_ok=True)
        logger.warning("rag_sops_directory_created_empty", path=SOPS_DIR)
        return

    chunks_to_embed = []
    for filename in os.listdir(SOPS_DIR):
        if not filename.endswith(".txt"):
            continue

        filepath = os.path.join(SOPS_DIR, filename)
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()

            # Split into chunks by double newline (paragraphs)
            paragraphs = [p.strip() for p in content.split("\n\n") if p.strip()]
            
            # Use the first line as the document title
            doc_title = paragraphs[0].split("\n")[0] if paragraphs else filename

            for i, p in enumerate(paragraphs):
                # Clean paragraph content
                clean_p = p.strip()
                if not clean_p:
                    continue
                chunks_to_embed.append({
                    "id": f"{filename}_{i}",
                    "filename": filename,
                    "doc_title": doc_title,
                    "content": clean_p,
                })
        except Exception as e:
            logger.error("rag_document_read_failed", file=filename, error=str(e))

    if not chunks_to_embed:
        logger.warning("rag_no_documents_found_to_embed")
        return

    # Call OpenAI embeddings API in batches
    import asyncio
    logger.info("rag_generating_embeddings", count=len(chunks_to_embed))
    
    batch_size = 5
    vectors = []
    
    for i in range(0, len(chunks_to_embed), batch_size):
        batch_chunks = chunks_to_embed[i:i + batch_size]
        batch_texts = [chunk["content"] for chunk in batch_chunks]
        
        batch_vectors = await generate_embeddings(batch_texts)
        if not batch_vectors or len(batch_vectors) != len(batch_texts):
            logger.error("rag_embeddings_batch_generation_failed", batch_start=i, batch_size=len(batch_texts))
            return
            
        vectors.extend(batch_vectors)
        
        # Delay to respect OpenAI rate limits
        if i + batch_size < len(chunks_to_embed):
            await asyncio.sleep(1.5)

    if len(vectors) != len(chunks_to_embed):
        logger.error("rag_embeddings_generation_mismatch", expected=len(chunks_to_embed), got=len(vectors))
        return

    # Save vectors to cache list
    _embeddings_cache = []
    for chunk, vector in zip(chunks_to_embed, vectors):
        _embeddings_cache.append({
            **chunk,
            "embedding": vector,
        })

    # Save to disk
    try:
        os.makedirs(os.path.dirname(EMBEDDINGS_CACHE_FILE), exist_ok=True)
        with open(EMBEDDINGS_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(_embeddings_cache, f, ensure_ascii=False, indent=2)
        logger.info("rag_embeddings_cached_to_disk", count=len(_embeddings_cache))
    except Exception as e:
        logger.error("rag_embeddings_cache_save_failed", error=str(e))


async def query_sops(query: str, top_k: int = 3) -> dict:
    """Retrieve relevant SOP chunks and synthesize an answer using GPT-4o-mini."""
    global _embeddings_cache
    if not _embeddings_cache:
        await initialize_embeddings()

    if not _embeddings_cache:
        return {
            "answer": "The RAG knowledge base is currently empty or has not been initialized. Please place SOP text files in backend/data/sops/.",
            "sources": []
        }

    # Embed user query
    query_vectors = await generate_embeddings([query])
    if not query_vectors:
        return {
            "answer": "Could not generate vector embeddings for the query. Please verify your internet connection and API key.",
            "sources": []
        }
    query_vector = query_vectors[0]

    # Calculate similarity scores
    scored_chunks = []
    for chunk in _embeddings_cache:
        sim = calculate_cosine_similarity(query_vector, chunk["embedding"])
        scored_chunks.append({
            "filename": chunk["filename"],
            "doc_title": chunk["doc_title"],
            "content": chunk["content"],
            "score": sim
        })

    # Sort and take top_k
    scored_chunks.sort(key=lambda x: x["score"], reverse=True)
    retrieved_chunks = scored_chunks[:top_k]

    # Construct the RAG synthesis prompt
    context_str = ""
    for idx, rc in enumerate(retrieved_chunks):
        context_str += f"[{idx+1}] Source: {rc['doc_title']} (File: {rc['filename']})\n{rc['content']}\n\n"

    system_prompt = (
        "You are the ShopSphere RAG Assistant, an expert digital twin logistics agent. "
        "Your goal is to answer operational questions regarding Standard Operating Procedures (SOPs), "
        "returns policies, carrier escalations, RFID calibrations, and festive playbooks. "
        "Answer the user's question using the provided context as your source of truth. "
        "Be extremely detailed, structured (using markdown, bullet points, or bold text), and operational. "
        "If the answer cannot be found in the context, answer standard logistics guidelines but note that "
        "it wasn't directly found in the local SOP files."
    )

    user_prompt = (
        f"Context:\n{context_str}\n"
        f"Question: {query}\n"
        f"Answer:"
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt}
    ]

    logger.info("rag_synthesizing_answer", query=query, retrieved_count=len(retrieved_chunks))
    answer = await generate_chat_completion(messages, temperature=0.2)

    # Format unique sources
    unique_sources = []
    seen_files = set()
    for rc in retrieved_chunks:
        if rc["filename"] not in seen_files:
            seen_files.add(rc["filename"])
            unique_sources.append({
                "filename": rc["filename"],
                "doc_title": rc["doc_title"],
                "relevance_score": round(rc["score"], 3)
            })

    return {
        "answer": answer,
        "sources": unique_sources
    }
