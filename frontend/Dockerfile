# Stage 1: Build
FROM node:26-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

# Pass building env vars if needed
ENV NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
ENV NEXT_PUBLIC_WS_URL=http://localhost:4000

RUN npm run build

# Stage 2: Runner
FROM node:26-alpine AS runner

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production && npm cache clean --force

COPY --from=builder /usr/src/app/.next ./.next
COPY --from=builder /usr/src/app/public ./public
COPY --from=builder /usr/src/app/src/app/globals.css ./src/app/globals.css

EXPOSE 3000

CMD ["npx", "next", "start", "-p", "3000"]
