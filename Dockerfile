# Dockerfile for SafeHire Backend & Full-Stack Deployment
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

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
