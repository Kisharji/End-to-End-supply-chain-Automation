"""Pydantic schemas for the Scenario Injection Engine."""

from typing import Any, Literal, Optional

from pydantic import BaseModel, Field

# ── Type aliases ──────────────────────────────────────────────────────────
ScenarioType = Literal[
    "demand_spike",
    "supplier_delay",
    "route_closure",
    "rfid_failure",
    "warehouse_fire",
    "truck_breakdown",
    "cyber_attack",
]

SeverityLevel = Literal["low", "medium", "high", "critical"]


class ScenarioRequest(BaseModel):
    """Request body for injecting a scenario into the simulation."""

    type: ScenarioType = Field(..., description="Category of the scenario to inject")
    warehouse_id: Optional[str] = Field(
        default=None,
        description="Optional: target warehouse UUID (uses first active warehouse if omitted)",
    )
    severity: SeverityLevel = Field(default="medium", description="Severity level")
    duration_hours: float = Field(
        default=4.0, gt=0, le=720, description="Estimated scenario duration in hours"
    )
    parameters: dict[str, Any] = Field(
        default_factory=dict,
        description="Scenario-specific tuning parameters",
    )


class ScenarioResponse(BaseModel):
    """Response returned after a scenario is injected."""

    scenario_id: str = Field(..., description="UUID of the underlying Alert record")
    type: str
    status: str = Field(..., description="'injected' | 'active' | 'resolved'")
    message: str
    impact: dict[str, Any]
    created_at: str = Field(..., description="ISO-8601 timestamp")


class ScenarioListItem(BaseModel):
    """Summary of a scenario/alert used in list responses."""

    scenario_id: str
    type: str
    severity: str
    status: str
    title: str
    message: str
    warehouse_id: Optional[str]
    created_at: str


class ScenarioResolveResponse(BaseModel):
    """Confirmation returned when a scenario is resolved."""

    scenario_id: str
    status: str
    resolved_at: str
    message: str
