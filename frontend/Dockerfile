# ==========================================================
# === BUILD STAGE =======================================
# ==========================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Build-time environment variable for API endpoint
ARG VITE_API_URL

# Copy dependency manifests first to leverage Docker caching
COPY package.json package-lock.json* ./

# Install dependencies (sin cache mount para compatibilidad)
RUN npm ci

# Copy configuration files
COPY vite.config.js ./
COPY index.html ./
COPY main.js ./
COPY eslint.config.js ./

# Copy public assets
COPY public/ ./public/

# Copy assets directory
COPY assets/ ./assets/

# Copy all remaining source files
COPY src/ ./src/

# Write environment variable into .env file used by Vite 
RUN echo "VITE_API_URL=${VITE_API_URL}" > .env

# Compile build (output in /dist)
RUN npm run build


# ==========================================================
# === RUNTIME STAGE =====================================
# ==========================================================
FROM nginx:alpine AS production

RUN echo '#!/bin/sh' > /docker-entrypoint-env.sh && \
    echo 'echo "Generating runtime configuration..."' >> /docker-entrypoint-env.sh && \
    echo 'cat > /usr/share/nginx/html/env-config.js << EOF' >> /docker-entrypoint-env.sh && \
    echo 'window.__ENV__ = {' >> /docker-entrypoint-env.sh && \
    echo '  VITE_API_URL: "${VITE_API_URL}",' >> /docker-entrypoint-env.sh && \
    echo '  VITE_OTEL_EXPORTER_OTLP_ENDPOINT: "${VITE_OTEL_EXPORTER_OTLP_ENDPOINT}"' >> /docker-entrypoint-env.sh && \
    echo '};' >> /docker-entrypoint-env.sh && \
    echo 'EOF' >> /docker-entrypoint-env.sh && \
    echo 'echo "Runtime configuration generated successfully"' >> /docker-entrypoint-env.sh && \
    chmod +x /docker-entrypoint-env.sh

# Copy compiled app from builder stage to Nginx web root
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Generate env config and start Nginx with default configuration
CMD ["/bin/sh", "-c", "/docker-entrypoint-env.sh && nginx -g 'daemon off;'"]
