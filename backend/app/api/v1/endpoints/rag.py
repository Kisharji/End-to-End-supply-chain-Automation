"""RAG operational query endpoint."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.api.deps import get_current_active_user
from app.models.user import User
from app.services import rag_service

router = APIRouter()


class RAGQueryRequest(BaseModel):
    query: str


class RAGSourceDetail(BaseModel):
    filename: str
    doc_title: str
    relevance_score: float


class RAGQueryResponse(BaseModel):
    answer: str
    sources: list[RAGSourceDetail]


@router.post("/query", response_model=RAGQueryResponse)
async def query_knowledge_base(
    payload: RAGQueryRequest,
    _current_user: User = Depends(get_current_active_user),
):
    """Query the ShopSphere SOP knowledge base and receive a synthesized response."""
    result = await rag_service.query_sops(payload.query)
    return result


@router.post("/refresh", status_code=200)
async def refresh_embeddings(
    _current_user: User = Depends(get_current_active_user),
):
    """Force re-indexing and embedding generation for all SOP documents."""
    await rag_service.initialize_embeddings(force_refresh=True)
    return {"status": "success", "message": "Embeddings re-indexed successfully"}
