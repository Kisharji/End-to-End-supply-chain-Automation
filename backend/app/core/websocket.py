"""WebSocket connection manager with room support.

Provides a centralised hub for managing WebSocket connections, supporting
both broadcast and room-based (topic) messaging patterns.
"""

from collections import defaultdict

from fastapi import WebSocket


class ConnectionManager:
    """Manage WebSocket connections with room-based grouping.

    Connections can optionally be added to named *rooms* (e.g.
    ``"alerts"``, ``"warehouse:WH-BLR-01"``), enabling targeted broadcast.
    """

    def __init__(self) -> None:
        self._active_connections: list[WebSocket] = []
        self._rooms: dict[str, list[WebSocket]] = defaultdict(list)

    async def connect(
        self,
        websocket: WebSocket,
        room: str | None = None,
    ) -> None:
        """Accept a WebSocket connection and optionally join a room."""
        await websocket.accept()
        self._active_connections.append(websocket)
        if room:
            self._rooms[room].append(websocket)

    def disconnect(
        self,
        websocket: WebSocket,
        room: str | None = None,
    ) -> None:
        """Remove a WebSocket from the active pool and any rooms."""
        if websocket in self._active_connections:
            self._active_connections.remove(websocket)
        if room and websocket in self._rooms.get(room, []):
            self._rooms[room].remove(websocket)
            if not self._rooms[room]:
                del self._rooms[room]
        else:
            # Remove from all rooms
            for r in list(self._rooms.keys()):
                if websocket in self._rooms[r]:
                    self._rooms[r].remove(websocket)
                    if not self._rooms[r]:
                        del self._rooms[r]

    async def send_personal(
        self,
        message: dict,
        websocket: WebSocket,
    ) -> None:
        """Send a JSON message to a single client."""
        await websocket.send_json(message)

    async def broadcast(self, message: dict) -> None:
        """Broadcast a JSON message to **all** active connections."""
        disconnected: list[WebSocket] = []
        for connection in self._active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        for ws in disconnected:
            self.disconnect(ws)

    async def broadcast_to_room(self, room: str, message: dict) -> None:
        """Broadcast a JSON message to all connections in *room*."""
        disconnected: list[WebSocket] = []
        for connection in self._rooms.get(room, []):
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        for ws in disconnected:
            self.disconnect(ws, room=room)

    @property
    def active_count(self) -> int:
        """Number of active WebSocket connections."""
        return len(self._active_connections)

    def room_count(self, room: str) -> int:
        """Number of connections in a specific room."""
        return len(self._rooms.get(room, []))


# Module-level singleton used throughout the application.
ws_manager = ConnectionManager()
