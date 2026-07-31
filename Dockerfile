# This is a multi-stage Dockerfile for Next.js production deployment

# ---- Base Stage ----
FROM node:20-alpine AS base
WORKDIR /app

# Copy package.json and package-lock.json (or yarn.lock)
COPY package.json ./ 
COPY package-lock.json ./ 

# Install dependencies
RUN npm ci --only=production

# ---- Builder Stage ----
FROM base AS builder
WORKDIR /app

# Copy all application code
COPY . .

# Build the Next.js application
RUN npm run build

# ---- Runner Stage ----
FROM node:20-alpine AS runner
WORKDIR /app

# Set environment variables
ENV NODE_ENV=production

# Copy production dependencies from base stage
COPY --from=base /app/node_modules ./node_modules

# Copy built application from builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Expose the port Next.js runs on
EXPOSE 3000

# Command to run the application
CMD ["npm", "start"]
