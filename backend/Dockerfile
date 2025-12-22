FROM node:20-alpine

# Install redis (local redis inside container)
RUN apk add --no-cache redis

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY src ./src

EXPOSE 4000

CMD ["sh", "-c", "redis-server --daemonize yes && node src/server.js"]
