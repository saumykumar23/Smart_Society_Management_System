# =======================================================
# Smart Society Backend Dockerfile (Node.js Express)
# =======================================================
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY . .

# Environment Defaults
ENV PORT=8080
ENV NODE_ENV=production
ENV ML_SERVICE_URL=http://ml-service:5001

EXPOSE 8080

CMD ["node", "index.js"]

