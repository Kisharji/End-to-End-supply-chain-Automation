import asyncio
import os
import sys
from app.services.rag_service import initialize_embeddings, query_sops

async def main():
    print("Forcing RAG embeddings refresh...")
    await initialize_embeddings(force_refresh=True)
    print("Refresh complete.")
    
    print("\nTesting query: 'condition grading for returned electronics'")
    result = await query_sops("condition grading for returned electronics")
    import json
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    asyncio.run(main())
