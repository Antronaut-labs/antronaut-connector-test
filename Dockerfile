FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

# Install dependencies
FROM base AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./ 
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
# Uncomment the following line to enable telemetry (optional)
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nextjs
RUN adduser --system --uid 1001 nextjs
USER nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nextjs /app/.next/standalone ./ 
COPY --from=builder --chown=nextjs:nextjs /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
