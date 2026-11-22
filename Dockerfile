# syntax=docker/dockerfile:1

# ---- deps: reproducible install from the lockfile
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --fetch-retries=6 --fetch-retry-mintimeout=5000 --fetch-timeout=120000

# ---- dev: next dev with the source bind-mounted (see compose.yaml); node_modules lives in a named volume
FROM node:24-alpine AS dev
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 WATCHPACK_POLLING=true
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npx", "next", "dev", "-H", "0.0.0.0", "-p", "3000"]

# ---- build: static export to /app/out
FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- site: nginx serving the static export
FROM nginx:alpine AS site
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80

# ---- admin: accessories dashboard (Node built-ins only, no npm install needed)
FROM node:24-alpine AS admin
WORKDIR /app
ENV NODE_ENV=production ADMIN_HOST=0.0.0.0 ADMIN_PORT=4400 ADMIN_AUTH_FILE=/data/auth.json
COPY admin/server.mjs admin/index.html admin/login.html ./admin/
# the login lives in a named volume at /data, never in the image; the data and photos are bind-mounted
RUN mkdir -p /data src/data public/products && chown -R node:node /data /app
USER node
EXPOSE 4400
CMD ["node", "admin/server.mjs"]
