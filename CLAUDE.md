# Smartphone Solutions

## Skill Management

Skills shared across projects are installed via symlink into each project's
`.claude/skills/`, not globally. This ensures:
- Reliable invocation via `Skill(...)` by name
- No namespace collisions between projects
- Manual `SKILL.md` reference always works

## Docker

Compose project `smartphone-solutions`, profiles `dev`, `admin`, `prod`. Every port is bound to 127.0.0.1.

```bash
docker compose --profile dev up --build -d      # next dev, live reload, http://127.0.0.1:3020
docker compose --profile admin up --build -d    # accessories dashboard, http://127.0.0.1:4400
docker compose --profile prod up --build -d     # nginx serving the static export, http://127.0.0.1:3021 (optional, not deployed)
docker compose -p smartphone-solutions down     # stop everything (named volumes kept)
```

- Dev bind-mounts the source; `node_modules` and `.next` live in named volumes (the Mac's `node_modules` is never mounted). Polling file watching is on. After changing `package.json`, run `docker compose --profile dev down -v` then `up --build`.
- Admin runs `admin/server.mjs` with `ADMIN_HOST=0.0.0.0` inside the container (default stays `127.0.0.1` natively). Host/Origin checks are unchanged. It writes to the real `src/data/` and `public/products/` via bind mounts. Its login is in the named volume `admin_auth` (`/data/auth.json`), separate from the native `admin/.auth.json`, never in an image. Photo upload needs macOS `sips` and `cwebp`, so it does not work in the container; price and alt edits do. If a native admin already uses 4400, run `ADMIN_PORT=4410 docker compose --profile admin up -d` and open `http://127.0.0.1:4410`.
- After editing prices the static site must be rebuilt (`npm run build`, or `docker compose --profile prod up --build -d`). The dev server shows them live.
