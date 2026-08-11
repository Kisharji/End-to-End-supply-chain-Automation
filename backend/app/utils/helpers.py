"""Miscellaneous helper functions."""

import uuid
from datetime import datetime, timezone


def generate_uuid() -> str:
    """Generate a new UUID4 as a string."""
    return str(uuid.uuid4())


def format_datetime(dt: datetime | None) -> str:
    """Format a datetime to ISO-8601 string, or return empty string."""
    if dt is None:
        return ""
    return dt.isoformat()


def format_currency(amount: float, currency: str = "INR") -> str:
    """Format a monetary amount with currency symbol.

    Supports INR (₹) and USD ($). Amounts above 1 crore (10M) are
    shown in crore notation for INR.
    """
    if currency == "INR":
        if amount >= 1_00_00_000:
            return f"₹{amount / 1_00_00_000:.2f} Cr"
        elif amount >= 1_00_000:
            return f"₹{amount / 1_00_000:.2f} L"
        return f"₹{amount:,.2f}"
    return f"${amount:,.2f}"


def utc_now() -> datetime:
    """Return the current UTC time as a timezone-aware datetime."""
    return datetime.now(timezone.utc)
