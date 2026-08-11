# ============================================================
# ShopSphere Control Tower — Backend Dockerfile
# Multi-stage build · Python 3.12 · FastAPI + Uvicorn
# ============================================================

# ---- Stage 1: Builder ----
FROM python:3.12-slim AS builder

# System dependencies required for building Python packages (argon2, etc.)
RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /build

# Install Python dependencies (layer-cached separately from app code)
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt


# ---- Stage 2: Runtime ----
FROM python:3.12-slim AS runtime

LABEL maintainer="ShopSphere Fulfillment Network <devops@shopsphere.io>"
LABEL description="ShopSphere Control Tower — FastAPI Backend"

# Runtime system deps only
RUN apt-get update && \
    apt-get install -y --no-install-recommends libpq5 curl && \
    rm -rf /var/lib/apt/lists/*

# Copy installed Python packages from builder
COPY --from=builder /install /usr/local

# Create non-root user
RUN groupadd --gid 1001 appuser && \
    useradd --uid 1001 --gid appuser --shell /bin/bash --create-home appuser

WORKDIR /app

# Copy application code
COPY --chown=appuser:appuser . .

# Create data directories
RUN mkdir -p /app/data/vector_db && chown -R appuser:appuser /app/data

# Switch to non-root user
USER appuser

# Expose API port
EXPOSE 8000

# Health check — hits the /health endpoint every 30 s
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
