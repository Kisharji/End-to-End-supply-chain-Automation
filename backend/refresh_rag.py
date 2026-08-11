import asyncio
from app.services.rag_service import initialize_embeddings
import structlog
structlog.configure(wrapper_class=structlog.make_filtering_bound_logger(20)) # INFO

async def main():
    print("Starting RAG embeddings refresh...")
    await initialize_embeddings(force_refresh=True)
    print("Done!")

if __name__ == "__main__":
    asyncio.run(main())
