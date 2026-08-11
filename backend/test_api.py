import asyncio
from app.services.llm_client import generate_chat_completion

async def main():
    messages = [{"role": "user", "content": "Say 'API Key is working!' if you can read this."}]
    response = await generate_chat_completion(messages)
    print("Response from LLM:")
    print(response)

if __name__ == "__main__":
    asyncio.run(main())
