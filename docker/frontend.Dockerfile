# ============================================================
# ShopSphere Control Tower — Frontend Dockerfile
# Multi-stage build · Node 20 + Nginx 1.25
# ============================================================

# ---- Stage 1: Build ----
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (layer-cached separately from source)
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --ignore-scripts=false

# Copy source and build
COPY frontend/ .
RUN npm run build


# ---- Stage 2: Serve ----
FROM nginx:1.25-alpine AS runtime

LABEL maintainer="ShopSphere Fulfillment Network <devops@shopsphere.io>"
LABEL description="ShopSphere Control Tower — React Frontend (Nginx)"

# Remove default nginx config and static files
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

# Copy custom nginx configuration
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built frontend assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -qO- http://localhost/health || exit 1

# Nginx runs as PID 1
CMD ["nginx", "-g", "daemon off;"]
