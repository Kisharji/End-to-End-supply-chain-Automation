# API Documentation — ShopSphere Control Tower

**Base URL:** `/api/v1`
**Authentication:** Bearer token in `Authorization` header

## Health

### `GET /health`
Returns system status, database connectivity, version, and uptime. No authentication required.

**Response 200:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "environment": "development",
  "database": "connected",
  "uptime_seconds": 1234.56,
  "timestamp": "2024-06-18T10:00:00Z"
}
```

## Authentication

### `POST /auth/register`
Create a new user account.

**Request:**
```json
{
  "email": "user@shopsphere.com",
  "username": "johndoe",
  "password": "securepass123",
  "full_name": "John Doe"
}
```

### `POST /auth/login`
Authenticate and receive JWT tokens. Uses `application/x-www-form-urlencoded` (OAuth2 form).

**Request:** `username=user@shopsphere.com&password=securepass123`

**Response 200:**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

### `POST /auth/refresh`
Exchange a refresh token for new tokens.

### `GET /auth/me`
Return the current authenticated user's profile.

## Users (Admin Only)

### `GET /users`
List all users. Query params: `skip`, `limit`.

### `GET /users/{user_id}`
Get a single user by ID.

### `PATCH /users/{user_id}`
Update user fields (full_name, role, is_active).

### `DELETE /users/{user_id}`
Deactivate a user (soft delete).

## Dashboard

### `GET /dashboard/summary`
Return aggregated KPIs for the control tower. Requires authentication.

**Response 200:** Returns `DashboardSummary` with entity counts, operational KPIs, alerts, and order status distribution.

## Warehouses

### `GET /warehouses`
List all warehouses. Query params: `skip`, `limit`.

### `GET /warehouses/{warehouse_id}`
Get warehouse detail by ID.

## Error Format

All errors return:
```json
{
  "detail": "Human-readable error message"
}
```

## WebSocket

**URL:** `ws://host/ws?token=<access_token>`
Real-time updates for dashboard data, alerts, and RFID events.
