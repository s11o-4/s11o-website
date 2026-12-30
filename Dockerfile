# Stage 1: build the TypeScript app
FROM node:22-alpine AS build

WORKDIR /src

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Compile the TypeScript server and bundle the web assets
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
COPY web ./web
RUN npm run build && npm prune --omit=dev

# Stage 2: minimal runtime image
FROM gcr.io/distroless/nodejs22-debian12:nonroot

# Serve on 8080 by default (override with PORT env var)
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

WORKDIR /app

COPY --from=build /src/package.json ./
COPY --from=build /src/node_modules ./node_modules
COPY --from=build /src/dist ./dist

USER nonroot:nonroot

ENTRYPOINT ["/nodejs/bin/node", "dist/server.js"]
