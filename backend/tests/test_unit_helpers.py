import re
from datetime import datetime, timezone

from app.utils.helpers import format_currency, format_datetime, generate_uuid, utc_now


def test_generate_uuid_returns_uuid4():
    value = generate_uuid()

    assert isinstance(value, str)
    assert re.fullmatch(
        r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}",
        value,
    )


def test_format_datetime_none_returns_empty_string():
    assert format_datetime(None) == ""


def test_format_datetime_returns_iso8601():
    dt = datetime(2025, 12, 31, 23, 59, 59, tzinfo=timezone.utc)
    assert format_datetime(dt) == "2025-12-31T23:59:59+00:00"


def test_format_currency_formats_inr_correctly():
    assert format_currency(1234.5) == "₹1,234.50"
    assert format_currency(150000) == "₹1.50 L"
    assert format_currency(12000000) == "₹1.20 Cr"


def test_format_currency_formats_usd_correctly():
    assert format_currency(1234.5, currency="USD") == "$1,234.50"


def test_utc_now_returns_timezone_aware_datetime():
    now = utc_now()
    assert now.tzinfo is not None
    assert now.utcoffset().total_seconds() == 0
