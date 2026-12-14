FROM node:22-alpine

WORKDIR /app

# Copy backend dependency manifests
COPY package*.json ./
RUN npm ci --only=production

# Copy backend source code
COPY src ./src
COPY uploads ./uploads

EXPOSE 5000

CMD ["node", "src/server.js"]
