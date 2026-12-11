---
title: "19. Docker, Reverse Proxies & Deployment"
order: 19
readTime: "10 min"
level: "Advanced"
---

# Docker, Reverse Proxies & Deployment

Why does a naive Node.js Docker image bloat to 1.2 GB and run as `root`—and why shouldn't Express terminate production TLS certificates by itself?

## The Mental Model: Shipping Container + Reception Lobby

**Docker** packages your runtime, dependencies, and code into an immutable shipping container so production matches staging byte-for-byte. In front of it sits a **reverse proxy** (Nginx, Caddy, or Cloud ALB) acting as the building's reception lobby—handling HTTPS/TLS, HTTP/2, gzip/brotli compression, and zero-downtime handoffs between old and new containers.

## Multi-Stage `Dockerfile` (Lean & Non-Root)

A **multi-stage build** installs dev tools and compiles TypeScript in stage 1, then copies *only* production dependencies and built artifacts into a tiny `node:22-alpine` image running as an unprivileged `node` user:

```dockerfile
# Stage 1: Install & build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Minimal production runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist

USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4000/healthz || exit 1
CMD ["node", "dist/server.js"]
```

Pair this with a `.dockerignore` containing `node_modules`, `.git`, `.env`, and `tests` so secrets and local caches never leak into image layers.

## Reverse Proxy With Nginx & TLS

Putting Nginx or Caddy in front of Node keeps your backend simple (plain HTTP inside a private VPC network) while Nginx terminates TLS, forwards real client IPs, and enforces body/timeout limits:

```nginx
server {
    listen 443 ssl http2;
    server_name api.example.com;

    ssl_certificate     /etc/letsencrypt/live/api.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.example.com/privkey.pem;

    client_max_body_size 5m;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Zero-Downtime Rolling Deploys

1. Start the **new** container (`v2`) alongside the **old** container (`v1`).
2. Wait until `v2`'s `/readyz` returns `200 OK` (and run backward-compatible DB migrations *before* switching traffic).
3. Point the reverse proxy / load balancer at `v2`, then send `SIGTERM` to drain `v1`.

## Watch Out: Baking `.env` Into Docker Images & Breaking DB Migrations

Never put `COPY .env .` inside a `Dockerfile`—anyone who pulls the image can read your secrets with `docker history` or `docker run sh`. Inject secrets via runtime environment variables (`--env-file` or Secrets Manager). Also never run destructive migrations (`DROP COLUMN`) in the same deploy where `v1` code is still reading that column; use **expand-and-contract** across two deploys.

## Practice

1. Create a `.dockerignore` and multi-stage `Dockerfile`, build the image, and compare its size to a single-stage `FROM node:22` build.
2. Run `docker run --rm <image> whoami` and confirm the container runs as `node`, not `root`.
3. Explain why `app.set("trust proxy", 1)` is required in Express when sitting behind the Nginx config above.
