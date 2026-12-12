FROM node:22-alpine AS build
ARG GIT_SHA=dev
ARG APP_VERSION=0.0.0
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm run build:server && npm prune --omit=dev

FROM node:22-alpine
ARG GIT_SHA=dev
ARG APP_VERSION=0.0.0
ENV NODE_ENV=production GIT_SHA=$GIT_SHA APP_VERSION=$APP_VERSION
WORKDIR /app
COPY --from=build /app/server.js ./server.js
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
EXPOSE 3000
CMD ["node", "server.js"]
