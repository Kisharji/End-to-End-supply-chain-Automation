"""WebSocket API endpoint — real-time KPI/alert push."""
import uuid
import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.services.websocket_service import manager, broadcast_kpi_update

router = APIRouter()

# Start the background KPI broadcaster once (will be managed by lifespan in prod)
_broadcaster_task: asyncio.Task | None = None


@router.websocket("/ws")
async def websocket_endpoint(
    ws: WebSocket,
    token: str = Query(default="demo"),  # In prod: validate JWT
):
    global _broadcaster_task
    connection_id = str(uuid.uuid4())[:8]

    await manager.connect(ws, connection_id)

    # Start broadcaster if not already running
    if _broadcaster_task is None or _broadcaster_task.done():
        _broadcaster_task = asyncio.create_task(broadcast_kpi_update())

    # Send welcome event
    await manager.send_to(connection_id, {
        "event": "connected",
        "connection_id": connection_id,
        "message": "Connected to ShopSphere Control Tower real-time feed",
        "active_connections": manager.connection_count,
    })

    try:
        while True:
            data = await ws.receive_json()
            event = data.get("event", "unknown")

            if event == "ping":
                await manager.send_to(connection_id, {"event": "pong", "connection_id": connection_id})
            elif event == "subscribe":
                await manager.send_to(connection_id, {
                    "event": "subscribed",
                    "channel": data.get("channel", "all"),
                })
            else:
                await manager.send_to(connection_id, {"event": "ack", "received": event})

    except WebSocketDisconnect:
        manager.disconnect(connection_id)
    except Exception:
        manager.disconnect(connection_id)
