# Online dashboard (`https://<your-domain>/admin`)

The accessories dashboard also runs online, as Cloudflare Pages Functions. When the owner saves a price, a description or a photo, the function commits the change to GitHub (`main`). Cloudflare Pages then rebuilds the site by itself, which takes about 1 to 2 minutes. There is no database.

The local tool (`npm run admin`, port 4400) is unchanged and still works.

## How it fits together

- `functions/admin/[[path]].js` is the Pages Function for everything under `/admin`.
- `dashboard-app/` holds the code and pages it uses (`handler.mjs`, `auth.mjs`, `github.mjs`, `image.mjs`, `index.html`, `login.html`).
- Pages: `/admin` (dashboard), `/admin/login`. API: `/admin/api/*`, `/admin/logout`.
- The accessories list is read from GitHub (`main`), not from the deployed site, so saves show up in the dashboard straight away.
- A photo and its JSON change go in ONE commit, so only one rebuild runs. Old photo files stay in the repo, so Undo keeps working.
- Photos are resized and converted in the browser (WebP, or JPEG on Safari) before upload.
- The password cannot be changed inside the dashboard (nothing to write to online). It is changed in Cloudflare, see below.

## Cloudflare Pages setup (once)

1. Cloudflare dashboard, Workers & Pages, Create, Pages, Connect to Git. Pick the GitHub repo `Inocent24/smartphone-solutions`, branch `main`.
2. Build command: `npm run build`. Build output directory: `out`. Root directory: leave empty.
3. If the build asks for it, set the environment variable `NODE_VERSION` to `22` (Next 16 needs Node 20.9 or newer).
4. Settings, Variables and Secrets (Production): add the four values below. Mark all four as **Secret** (Encrypt).
5. Redeploy once after adding them. Then open `https://<your-domain>/admin`.

| Name | Value |
| --- | --- |
| `GITHUB_TOKEN` | Fine-grained personal access token. Repository access: only `Inocent24/smartphone-solutions`. Permissions: Contents = Read and write (nothing else). Set an expiry and note the date to renew it. |
| `DASHBOARD_USER` | The login name, for example `marvin`. |
| `DASHBOARD_PASSWORD_HASH` | Output of `node scripts/dashboard-hash.mjs` (see below). |
| `SESSION_SECRET` | A long random string, for example the output of `openssl rand -base64 48`. Changing it logs everyone out. |

Optional: `GITHUB_REPO` (default `Inocent24/smartphone-solutions`), `GITHUB_BRANCH` (default `main`), `GITHUB_API` (default `https://api.github.com`, only changed for testing against a mock).

## Making the password hash

```bash
node scripts/dashboard-hash.mjs
```

It asks for the password twice (hidden, at least 10 characters) and prints a line like `pbkdf2$100000$...$...`. Paste that whole line into `DASHBOARD_PASSWORD_HASH`. To change the password later, run it again, replace the value in Cloudflare and redeploy. Existing logins stay valid until they expire (12 hours) unless `SESSION_SECRET` is changed too.

## Security notes

- Login uses PBKDF2-SHA256 (100000 iterations, the Workers maximum), a constant-time compare and a 1 second delay on a wrong password. There is no lockout (no storage online), so use a long password.
- Sessions are signed cookies (HttpOnly, Secure, SameSite=Strict, path `/admin`, 12 hours). Log out clears the cookie in that browser.
- Every change request must come from the site's own origin and carry the `X-Admin: 1` header.
- Responses are `noindex`, `no-store`, with a strict Content-Security-Policy. `robots.txt` disallows `/admin`. The GitHub token never reaches the browser.

## Warning: the dashboard commits to `main`

Every save is a commit on `main` made by the token's owner. Before editing code or data locally, run `git pull`, or your push will be rejected (or you will overwrite a dashboard change). Avoid using the local `npm run admin` and the online dashboard at the same time for the same reason.

## Local testing without GitHub

```bash
npm run build
MOCK_PORT=8799 node scripts/mock-github.mjs &        # fake GitHub API
npx wrangler pages dev out --port 8788 \
  -b GITHUB_TOKEN=test-token -b GITHUB_API=http://127.0.0.1:8799 \
  -b DASHBOARD_USER=marvin -b "DASHBOARD_PASSWORD_HASH=<hash>" -b SESSION_SECRET=anything-long
```
