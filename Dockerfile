# Dockerfile for SafeHire Backend & Full-Stack Deployment (Debian Trixie provides GLIBC >= 2.38 required by sqlite3 v6)
FROM node:20-trixie-slim

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy application source code
COPY . .

# Seed initial SQLite database
RUN node server/seed.js

# Expose default backend port
EXPOSE 5000

ENV NODE_ENV=production
ENV PORT=5000

# Start Express API Server
CMD ["node", "server/server.js"]

