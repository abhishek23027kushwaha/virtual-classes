# Stage 1: Build TypeScript backend into dist/
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json index.ts seedCourses.ts ./
COPY config ./config
COPY controllers ./controllers
COPY middlewares ./middlewares
COPY models ./models
COPY routers ./routers
COPY services ./services
COPY src ./src

RUN npx tsc

# Stage 2: Minimal production runtime
FROM node:22-alpine AS runner

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist

# Ensure Multer local temp upload directory exists and is writable by non-root user
RUN mkdir -p /app/public && chown -R node:node /app

USER node

EXPOSE 8000

CMD ["node", "dist/index.js"]
