# Multi-stage production container for IS373 Deliverable 2 RAG Application
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3002

# Copy package and source files
COPY package.json ./
COPY src/ ./src/
COPY corpus/ ./corpus/
COPY public/ ./public/
COPY tests/ ./tests/

# Set up non-root user for security
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs
USER nodejs

EXPOSE 3002

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3002/api/health || exit 1

CMD ["node", "src/server.js"]

