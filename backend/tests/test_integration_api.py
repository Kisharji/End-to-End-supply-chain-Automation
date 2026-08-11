import pytest


@pytest.mark.anyio
async def test_root_endpoint_should_return_app_info(async_client):
    response = await async_client.get("/")

    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "ShopSphere Control Tower"
    assert data["version"] == "1.0.0"
    assert data["health"] == "/api/v1/health"


@pytest.mark.anyio
async def test_health_endpoint_returns_healthy_status(async_client):
    response = await async_client.get("/api/v1/health")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] in {"healthy", "degraded"}
    assert data["environment"] == "testing"
    assert data["database"] in {"connected", "disconnected"}
    assert "uptime_seconds" in data
    assert "timestamp" in data
