# Base stage
FROM node:22-alpine AS base

WORKDIR /app

# Development stage - hot reload, host volume mount
FROM base AS dev

# Enable polling for file watching (needed for Docker volume mounts)
ENV WATCHPACK_POLLING=true
ENV CHOKIDAR_USEPOLLING=true

EXPOSE 3000

# Use yarn dev for hot reload
CMD ["yarn", "dev"]

# Dependencies stage for production
FROM base AS deps

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Production build stage
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN yarn build

# Production stage
FROM base AS prod

ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["node", "server.js"]
