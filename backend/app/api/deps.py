"""Shared API dependency re-exports.

Import common dependencies here so that endpoint modules can use a
single import path: ``from app.api.deps import ...``
"""

from app.core.dependencies import (  # noqa: F401
    get_current_active_user,
    get_current_user,
    get_db,
    require_role,
)
