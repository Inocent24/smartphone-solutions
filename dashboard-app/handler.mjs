// Request handler for https://<site>/admin (Cloudflare Pages Function). Credentials and the GitHub token come from env.
import indexHtml from "./index.html";
import loginHtml from "./login.html";
import { checkLogin, makeSession, readSession, sessionCookie, clearCookie } from "./auth.mjs";
import { HttpError, commitChange, readAccessories, listProducts, PRODUCTS_DIR } from "./github.mjs";
import { imageInfo } from "./image.mjs";

const MAX_JSON = 64 * 1024;
const MAX_FORM = 16 * 1024;
const MAX_PHOTO = 5 * 1024 * 1024; // the browser already shrinks photos to ~1100 px, so real uploads are far smaller
const FAIL_DELAY_MS = 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
const stamp = () => new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14).replace(/^(\d{8})/, "$1-");

async function sha256b64(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  let s = "";
  for (const b of new Uint8Array(d)) s += String.fromCharCode(b);
  return btoa(s);
}

// Only the page's own inline <script> blocks (by SHA-256 hash) may run; data goes only to this site.
async function cspFor(html) {
  const hashes = [];
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) hashes.push(`'sha256-${await sha256b64(m[1])}'`);
  return [
    "default-src 'none'",
    `script-src ${hashes.join(" ") || "'none'"}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' blob: data:",
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

const baseHeaders = () => ({
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
});

async function page(html, status = 200, extra = {}) {
  return new Response(html, {
    status,
    headers: {
      ...baseHeaders(),
      "Content-Type": "text/html; charset=utf-8",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": await cspFor(html),
      ...extra,
    },
  });
}

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...baseHeaders(), "Content-Type": "application/json; charset=utf-8", ...extra } });

const redirect = (to, extra = {}) => new Response(null, { status: 302, headers: { ...baseHeaders(), Location: to, ...extra } });

async function readLimited(request, limit) {
  const declared = Number(request.headers.get("Content-Length"));
  if (declared > limit) throw new HttpError(413, `Request body is larger than ${Math.round(limit / 1024)} KB.`);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > limit) throw new HttpError(413, `Request body is larger than ${Math.round(limit / 1024)} KB.`);
  return bytes;
}

async function readJson(request, limit = MAX_JSON) {
  try {
    const v = JSON.parse(new TextDecoder().decode(await readLimited(request, limit)));
    if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error();
    return v;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "Body must be a JSON object.");
  }
}

function findItem(data, name) {
  if (typeof name !== "string" || !name) throw new HttpError(400, "Missing item name.");
  for (const c of data.categories) for (const i of c.items) if (i.name === name) return i;
  throw new HttpError(404, `No accessory named "${name}".`);
}

const label = (name) => String(name).replace(/[\r\n]+/g, " ").slice(0, 80);

async function handleApi(request, env, url, route) {
  if (route === "GET /admin/api/accessories") return json(await readAccessories(env));

  if (route === "PUT /admin/api/price") {
    const { name, price } = await readJson(request);
    if (price !== null && !(Number.isInteger(price) && price >= 0 && price <= 10_000_000)) {
      throw new HttpError(400, "Price must be a whole number from 0 to 10,000,000, or null.");
    }
    return json(await commitChange(env, `dashboard: ${price === null ? "clear" : "set"} price for ${label(name)}`, (data) => {
      findItem(data, name).price = price;
    }));
  }

  if (route === "PUT /admin/api/alt") {
    const body = await readJson(request);
    const alt = typeof body.alt === "string" ? body.alt.trim() : "";
    if (alt.length < 1 || alt.length > 200) throw new HttpError(400, "Alt text must be 1 to 200 characters.");
    return json(await commitChange(env, `dashboard: update photo description for ${label(body.name)}`, (data) => {
      const item = findItem(data, body.name);
      if (!item.photo) throw new HttpError(400, "That item has no photo yet.");
      item.photo.alt = alt;
    }));
  }

  if (route === "POST /admin/api/photo") {
    const name = url.searchParams.get("name");
    const altParam = url.searchParams.get("alt")?.trim();
    if (altParam && altParam.length > 200) throw new HttpError(400, "Alt text must be 200 characters or fewer.");
    const type = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    if (type !== "image/webp" && type !== "image/jpeg") throw new HttpError(415, "Photo must be a WebP or JPEG image.");
    const bytes = await readLimited(request, MAX_PHOTO);
    if (!bytes.length) throw new HttpError(400, "Empty upload.");
    const info = imageInfo(bytes);
    if (!info || info.type !== type || !info.w || !info.h || Math.max(info.w, info.h) > 4000) {
      throw new HttpError(415, "That file could not be read as a photo.");
    }
    const file = `${slug(String(name))}-${stamp()}.${info.ext}`;
    return json(await commitChange(env, `dashboard: new photo for ${label(name)}`, (data) => {
      const item = findItem(data, name);
      item.photo = { src: `/products/${file}`, alt: altParam || item.photo?.alt || name, w: info.w, h: info.h };
      // old photo files stay in the repo (never overwritten), so Undo can bring them back
      return { files: [{ path: `${PRODUCTS_DIR}/${file}`, bytes }] };
    }));
  }

  if (route === "PUT /admin/api/photo-restore") {
    // undo support: put back a previous photo object (or no photo). Only files already in /products/ are accepted.
    const body = await readJson(request);
    const ph = body.photo;
    let photo = null;
    if (ph !== null) {
      const valid = ph && typeof ph === "object" && !Array.isArray(ph) &&
        typeof ph.src === "string" && /^\/products\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(ph.src) && !ph.src.includes("..") &&
        typeof ph.alt === "string" && ph.alt.trim().length >= 1 && ph.alt.trim().length <= 200 &&
        Number.isInteger(ph.w) && ph.w > 0 && ph.w <= 20000 && Number.isInteger(ph.h) && ph.h > 0 && ph.h <= 20000;
      if (!valid) throw new HttpError(400, "That photo cannot be restored.");
      photo = { src: ph.src, alt: ph.alt.trim(), w: ph.w, h: ph.h };
    }
    return json(await commitChange(env, `dashboard: restore photo for ${label(body.name)}`, async (data, { sha }) => {
      const item = findItem(data, body.name);
      if (photo && !(await listProducts(env, sha)).has(photo.src.slice("/products/".length))) {
        throw new HttpError(400, "That photo file no longer exists.");
      }
      item.photo = photo;
    }));
  }

  throw new HttpError(404, "Unknown API route.");
}

export async function handle(request, env) {
  try {
    const url = new URL(request.url);
    const secure = url.protocol === "https:";
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
    const method = request.method;
    const route = `${method} ${path}`;
    const mutating = method !== "GET" && method !== "HEAD";

    if (!env.DASHBOARD_USER || !env.DASHBOARD_PASSWORD_HASH || !env.SESSION_SECRET) {
      throw new HttpError(500, "The dashboard is not set up yet (missing login settings).");
    }
    if (mutating) {
      if (request.headers.get("Origin") !== url.origin) throw new HttpError(403, "Bad Origin header.");
      if (request.headers.get("X-Admin") !== "1") throw new HttpError(403, "Missing X-Admin header.");
    }

    if (path === "/admin/login") {
      if (!mutating) {
        if (await readSession(env, request)) return redirect("/admin");
        return page(loginHtml.replace("{{MODE}}", "login"));
      }
      if (method !== "POST") throw new HttpError(405, "Method not allowed.");
      let body;
      try { body = JSON.parse(new TextDecoder().decode(await readLimited(request, MAX_FORM))); } catch (e) {
        if (e instanceof HttpError) throw e;
        throw new HttpError(400, "Body must be a JSON object.");
      }
      const good = body && typeof body.username === "string" && typeof body.password === "string" && body.password.length <= 200 &&
        (await checkLogin(env, body.username, body.password));
      if (!good) {
        await sleep(FAIL_DELAY_MS);
        throw new HttpError(401, "Wrong username or password.");
      }
      return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(await makeSession(env, env.DASHBOARD_USER), secure) });
    }

    const isDashboard = path === "/admin" || path.startsWith("/admin/");
    if (!isDashboard) throw new HttpError(404, "Not found.");
    const session = await readSession(env, request);
    if (!session) {
      if (path.startsWith("/admin/api/") || path === "/admin/logout") {
        return json({ error: "Please log in again." }, 401, { "Set-Cookie": clearCookie(secure) });
      }
      return redirect("/admin/login");
    }

    if (route === "POST /admin/logout") return json({ ok: true }, 200, { "Set-Cookie": clearCookie(secure) });
    if (route === "GET /admin/api/me") return json({ username: session.username, displayName: session.username });
    if (route === "POST /admin/api/password") {
      throw new HttpError(501, "The password is changed in the Cloudflare settings (DASHBOARD_PASSWORD_HASH).");
    }
    if (path.startsWith("/admin/api/")) return await handleApi(request, env, url, route);
    if (path === "/admin" && method === "GET") return page(indexHtml);
    throw new HttpError(404, "Not found.");
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: "Something went wrong on the server." }, 500);
  }
}
