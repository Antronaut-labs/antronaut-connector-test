# Install dependencies
FROM node:18-alpine AS deps

# Check https://github.com/nodejs/docker-node/tree/b4117f933da21df46e5f7f3b979f1e7b77856f55/packages/latest
# for the most recent version

# The user of the container
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

WORKDIR /app

COPY package.json package-lock.json* ./ 
RUN npm ci

# Build the application
FROM node:18-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image
FROM node:18-alpine AS runner

WORKDIR /app

ENV NODE_ENV production
# Uncomment the following line in case you want to disable telemetry during runtime
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# The entrypoint of the application is the Next.js server
# You can change this to serve static files if you prefer
# COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./ 
# COPY --from=builder /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

# Run the application
CMD ["npm", "start"]