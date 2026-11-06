# Stage 1: build the static binary
FROM golang:1.26-alpine AS build

WORKDIR /src

# Cache dependencies first for faster incremental builds
COPY go.mod ./
RUN go mod download

# Copy the full source and build a static, stripped binary
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build \
        -trimpath \
        -ldflags="-s -w" \
        -o /out/s11o-website \
        ./cmd/web

# Stage 2: minimal runtime image
FROM gcr.io/distroless/static-debian12:nonroot

# Serve on 8080 by default (override with PORT env var)
ENV PORT=8080
EXPOSE 8080

COPY --from=build /out/s11o-website /s11o-website

USER nonroot:nonroot

ENTRYPOINT ["/s11o-website"]
