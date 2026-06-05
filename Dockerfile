# Multi-stage build for ESP32 Visual Programming Platform
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy frontend package files
COPY package*.json ./
COPY src/ ./src/
COPY public/ ./public/

# Install frontend dependencies
RUN npm install --production

# Build frontend
RUN npm run build

# Production stage
FROM node:18-alpine AS production

# Install Arduino CLI
RUN apk add --no-cache \
    python3 \
    py3-pip \
    git \
    curl \
    unzip

# Install Arduino CLI
RUN curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | sh

# Add Arduino CLI to PATH
ENV PATH="/root/bin:$PATH"

# Install ESP32 board support
RUN arduino-cli core update-index && \
    arduino-cli core install esp32:esp32

WORKDIR /app

# Copy backend files
COPY server.js ./
COPY package*.json ./

# Install backend dependencies
RUN npm install --production

# Copy built frontend
COPY --from=frontend-builder /app/frontend/build ./build

# Create projects directory
RUN mkdir -p projects

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3001/api/health || exit 1

# Start the server
CMD ["node", "server.js"]
