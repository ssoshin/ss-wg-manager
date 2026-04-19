# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Build client
COPY tsconfig.json vite.config.ts index.html ./
COPY public ./public
COPY src ./src
RUN npm run build:client

# Production stage
FROM node:22-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init curl

# Create non-root user
RUN addgroup -S wg-manager && adduser -S wg-manager -G wg-manager

# Install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy built client
COPY --from=builder /app/dist/client ./dist/client

# Copy server code
COPY server ./server
COPY tsconfig.server.json ./

# Set ownership
RUN chown -R wg-manager:wg-manager /app

# Switch to non-root user
USER wg-manager

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

EXPOSE 3000 3001

# Use dumb-init to handle signals
ENTRYPOINT ["dumb-init", "--"]

# Start both client and server
CMD ["npm", "run", "dev"]
