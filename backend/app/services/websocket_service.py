"""WebSocket connection manager and broadcast service."""
import asyncio
import json
import random
from typing import Dict
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active: Dict[str, WebSocket] = {}

    async def connect(self, ws: WebSocket, connection_id: str):
        await ws.accept()
        self.active[connection_id] = ws

    def disconnect(self, connection_id: str):
        self.active.pop(connection_id, None)

    async def broadcast(self, message: dict):
        dead = []
        for cid, ws in list(self.active.items()):
            try:
                await ws.send_json(message)
            except Exception:
                dead.append(cid)
        for cid in dead:
            self.disconnect(cid)

    async def send_to(self, connection_id: str, message: dict):
        ws = self.active.get(connection_id)
        if ws:
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(connection_id)

    @property
    def connection_count(self) -> int:
        return len(self.active)


manager = ConnectionManager()


async def broadcast_kpi_update():
    """Broadcast a synthetic KPI delta every 5 seconds to all connected clients."""
    while True:
        await asyncio.sleep(5)
        if manager.connection_count == 0:
            continue
        payload = {
            "event": "kpi_update",
            "data": {
                "fill_rate": round(97 + random.uniform(-1, 1), 2),
                "on_time_delivery": round(93 + random.uniform(-2, 2), 2),
                "active_alerts": random.randint(3, 8),
                "in_transit": random.randint(1100, 1400),
                "orders_today": random.randint(1800, 2200),
            }
        }
        await manager.broadcast(payload)
