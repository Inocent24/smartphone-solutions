// Local-only accessories dashboard server. Node built-ins only. Run with `npm run admin`.
import http from "node:http";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import readline from "node:readline/promises";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_FILE = path.join(ROOT, "src", "data", "accessories.json");
const INDEX_FILE = path.join(ROOT, "admin", "index.html");
const PRODUCTS_DIR = path.join(PUBLIC_DIR, "products");
const CWEBP = "/usr/local/bin/cwebp";
const LOGIN_FILE = path.join(ROOT, "admin", "login.html");
const AUTH_FILE = process.env.ADMIN_AUTH_FILE ? path.resolve(process.env.ADMIN_AUTH_FILE) : path.join(ROOT, "admin", ".auth.json");
const COOKIE = "ss_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_FORM = 16 * 1024;
const MAX_FAILS = 5;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const PORT = Number(process.env.ADMIN_PORT) || 4400;
// Bind address. Stays 127.0.0.1 unless ADMIN_HOST is set; Docker sets 0.0.0.0 (the compose port mapping is still loopback-only).
// The Host/Origin checks below are unchanged and still only accept 127.0.0.1:PORT or localhost:PORT.
const HOST = process.env.ADMIN_HOST || "127.0.0.1";
const MAX_JSON = 64 * 1024;
const MAX_PHOTO = 20 * 1024 * 1024;
const MAX_SIDE = 1100;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Content-Security-Policy: only the page's own inline <script> blocks (by SHA-256 hash) may run, data goes only
// to this server, fonts only from Google Fonts, and the page can't be framed or post forms elsewhere.
function cspFor(html) {
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((m) => `'sha256-${crypto.createHash("sha256").update(m[1], "utf8").digest("base64")}'`);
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

function send(res, status, body, type = "application/json; charset=utf-8", extra = {}) {
  const headers = { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra };
  if (type.startsWith("text/html")) {
    headers["X-Frame-Options"] = "DENY";
    headers["Referrer-Policy"] = "no-referrer";
    headers["Content-Security-Policy"] = cspFor(String(body));
  }
  res.writeHead(status, headers);
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      req.destroy();
      throw new HttpError(413, `Request body is larger than ${Math.round(limit / 1024)} KB.`);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(req) {
  const raw = await readBody(req, MAX_JSON);
  try {
    const v = JSON.parse(raw.toString("utf8"));
    if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error();
    return v;
  } catch {
    throw new HttpError(400, "Body must be a JSON object.");
  }
}

async function loadData() {
  return JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
}

async function saveData(data) {
  const tmp = path.join(path.dirname(DATA_FILE), `.accessories.${process.pid}.${Date.now()}.tmp`);
  await fs.writeFile(tmp, JSON.stringify(data, null, 2) + "\n");
  await fs.rename(tmp, DATA_FILE);
}

function findItem(data, name) {
  if (typeof name !== "string" || !name) throw new HttpError(400, "Missing item name.");
  for (const c of data.categories) {
    for (const i of c.items) if (i.name === name) return i;
  }
  throw new HttpError(404, `No accessory named "${name}".`);
}

// serialise writes so two quick requests cannot interleave read-modify-write
let queue = Promise.resolve();
function exclusive(fn) {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

async function imageSize(file) {
  const { stdout } = await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file]);
  const w = Number(/pixelWidth:\s*(\d+)/.exec(stdout)?.[1]);
  const h = Number(/pixelHeight:\s*(\d+)/.exec(stdout)?.[1]);
  if (!w || !h) throw new Error("Could not read image size.");
  return { w, h };
}

async function processPhoto(bytes) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ss-admin-"));
  try {
    const inFile = path.join(dir, "in");
    const png = path.join(dir, "in.png");
    const out = path.join(dir, "out.webp");
    await fs.writeFile(inFile, bytes);
    try {
      await run("sips", ["-s", "format", "png", inFile, "--out", png]);
    } catch {
      throw new HttpError(415, "That file could not be read as an image.");
    }
    const { w, h } = await imageSize(png);
    const args = ["-q", "82"];
    if (Math.max(w, h) > MAX_SIDE) {
      const k = MAX_SIDE / Math.max(w, h);
      args.push("-resize", String(Math.max(1, Math.round(w * k))), String(Math.max(1, Math.round(h * k))));
    }
    args.push(png, "-o", out);
    try {
      await run(CWEBP, args);
    } catch {
      throw new HttpError(500, "Photo conversion (cwebp) failed.");
    }
    return { out, size: await imageSize(out), dir };
  } catch (e) {
    await fs.rm(dir, { recursive: true, force: true });
    throw e;
  }
}


// ---------- login, sessions, credentials ----------
const scrypt = (password, salt) =>
  new Promise((resolve, reject) =>
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key))));

async function readAuth() {
  try {
    const a = JSON.parse(await fs.readFile(AUTH_FILE, "utf8"));
    if (typeof a.username === "string" && typeof a.salt === "string" && typeof a.hash === "string") return a;
  } catch { /* missing or unreadable: treated as not set up */ }
  return null;
}

async function writeAuth(username, password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt);
  const creds = { username, salt: salt.toString("hex"), hash: hash.toString("hex"), created: new Date().toISOString() };
  // keep the name shown in the dashboard corner when the password changes
  const prev = await readAuth();
  if (prev && typeof prev.displayName === "string") creds.displayName = prev.displayName;
  const tmp = `${AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(creds, null, 2) + "\n", { mode: 0o600 });
  await fs.chmod(tmp, 0o600);
  await fs.rename(tmp, AUTH_FILE);
  return creds;
}

// always runs a full scrypt so a wrong username takes as long as a wrong password
async function checkLogin(creds, username, password) {
  const salt = Buffer.from(creds.salt, "hex");
  const expected = Buffer.from(creds.hash, "hex");
  const got = await scrypt(String(password), salt);
  const hashOk = got.length === expected.length && crypto.timingSafeEqual(got, expected);
  const a = Buffer.from(String(username)), b = Buffer.from(creds.username);
  const nameOk = a.length === b.length && crypto.timingSafeEqual(a, b);
  return hashOk && nameOk;
}

const sessions = new Map(); // token -> { username, expires }
setInterval(() => {
  const now = Date.now();
  for (const [t, s] of sessions) if (s.expires <= now) sessions.delete(t);
}, 10 * 60 * 1000).unref();

function newSession(username) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { username, expires: Date.now() + SESSION_MS });
  return token;
}
const sessionCookie = (token) => `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}`;
const clearCookie = () => `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;

function tokenOf(req) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === COOKIE) return part.slice(i + 1).trim();
  }
  return null;
}
function sessionOf(req) {
  const token = tokenOf(req);
  const s = token && sessions.get(token);
  if (!s) return null;
  if (s.expires <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  s.expires = Date.now() + SESSION_MS; // sliding
  return { token, username: s.username };
}

// password checks run one at a time, so a burst of parallel guesses can't all be checked before the lock
// starts (audit 2026-11-17: 200 parallel guesses got the correct one through)
let authQueue = Promise.resolve();
function serialAuth(fn) {
  const next = authQueue.then(fn, fn);
  authQueue = next.catch(() => {});
  return next;
}

// global limiter (this server only listens on localhost)
let fails = [];
let lockedUntil = 0;
function lockMessage() {
  const mins = Math.max(1, Math.ceil((lockedUntil - Date.now()) / 60000));
  const at = new Date(lockedUntil).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `Too many failed attempts. Try again at ${at} (in about ${mins} minute${mins === 1 ? "" : "s"}).`;
}
function assertNotLocked() {
  if (lockedUntil > Date.now()) throw new HttpError(429, lockMessage());
}
function recordFailure() {
  const now = Date.now();
  fails = fails.filter((t) => now - t < FAIL_WINDOW_MS);
  fails.push(now);
  if (fails.length >= MAX_FAILS) {
    lockedUntil = now + LOCK_MS;
    fails = [];
  }
}

function checkOrigin(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return;
  if (origin !== `http://127.0.0.1:${PORT}` && origin !== `http://localhost:${PORT}`) throw new HttpError(403, "Bad Origin header.");
}

async function readForm(req) {
  const raw = (await readBody(req, MAX_FORM)).toString("utf8");
  const type = (req.headers["content-type"] || "").toLowerCase();
  if (type.startsWith("application/json")) {
    try {
      const v = JSON.parse(raw);
      if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error();
      return v;
    } catch {
      throw new HttpError(400, "Body must be a JSON object.");
    }
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

const validUsername = (u) => typeof u === "string" && /^[A-Za-z0-9._-]{3,32}$/.test(u);
const validPassword = (p) => typeof p === "string" && p.length >= 10 && p.length <= 200;
const redirect = (res, to, headers = {}) => {
  res.writeHead(302, { Location: to, "Cache-Control": "no-store", ...headers });
  res.end();
};

let settingUp = false;
async function pageRoutes(req, res, url, creds, session) {
  const p = url.pathname;
  const isGet = req.method === "GET" || req.method === "HEAD";
  if (p === "/login" || p === "/setup") {
    if (p === "/setup" && creds) {
      if (!isGet) throw new HttpError(404, "Not found.");
      return redirect(res, "/login");
    }
    if (p === "/login" && !creds) return redirect(res, "/setup");
    if (isGet) {
      if (session) return redirect(res, "/");
      const page = (await fs.readFile(LOGIN_FILE, "utf8")).replace("{{MODE}}", p.slice(1));
      return send(res, 200, page, TYPES[".html"]);
    }
    if (req.method !== "POST") throw new HttpError(405, "Method not allowed.");
    const body = await readForm(req);
    if (p === "/setup") {
      if (settingUp) throw new HttpError(409, "Setup is already in progress.");
      settingUp = true;
      try {
        if (!validUsername(body.username)) throw new HttpError(400, "Username must be 3 to 32 characters: letters, numbers, dot, dash or underscore.");
        if (!validPassword(body.password)) throw new HttpError(400, "Password must be at least 10 characters.");
        if (body.password !== body.confirm) throw new HttpError(400, "The two passwords do not match.");
        if (await readAuth()) throw new HttpError(404, "Not found.");
        await writeAuth(body.username, body.password);
      } finally {
        settingUp = false;
      }
      return send(res, 200, { ok: true }, undefined, { "Set-Cookie": sessionCookie(newSession(body.username)) });
    }
    await serialAuth(async () => {
      assertNotLocked();
      const ok = typeof body.username === "string" && typeof body.password === "string" && body.password.length <= 200 &&
        (await checkLogin(creds, body.username, body.password));
      if (!ok) {
        recordFailure();
        if (lockedUntil > Date.now()) throw new HttpError(429, lockMessage());
        throw new HttpError(401, "Wrong username or password.");
      }
      fails = [];
    });
    return send(res, 200, { ok: true }, undefined, { "Set-Cookie": sessionCookie(newSession(creds.username)) });
  }
  return false;
}

async function handleAuthApi(req, res, url, creds, session) {
  const route = `${req.method} ${url.pathname}`;
  if (route === "GET /api/me") {
    const displayName = typeof creds.displayName === "string" && creds.displayName.trim() ? creds.displayName.trim().slice(0, 60) : session.username;
    return send(res, 200, { username: session.username, displayName });
  }
  if (route === "POST /logout") {
    sessions.delete(session.token);
    return send(res, 200, { ok: true }, undefined, { "Set-Cookie": clearCookie() });
  }
  if (route === "POST /api/password") {
    const body = await readForm(req);
    await serialAuth(async () => {
      assertNotLocked();
      if (typeof body.current !== "string" || body.current.length > 200 || !(await checkLogin(creds, creds.username, body.current))) {
        recordFailure();
        if (lockedUntil > Date.now()) throw new HttpError(429, lockMessage());
        throw new HttpError(403, "Current password is wrong.");
      }
    });
    if (!validPassword(body.next)) throw new HttpError(400, "New password must be at least 10 characters.");
    await writeAuth(creds.username, body.next);
    for (const t of [...sessions.keys()]) if (t !== session.token) sessions.delete(t);
    return send(res, 200, { ok: true });
  }
  return false;
}

if (process.argv.includes("--reset-login")) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question("Type RESET to delete the dashboard login: ");
  rl.close();
  if (answer.trim() === "RESET") {
    await fs.rm(AUTH_FILE, { force: true });
    console.log("Login deleted. Start the dashboard and it will ask you to create a new one.");
  } else {
    console.log("Nothing changed.");
  }
  process.exit(0);
}

async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  if (route === "GET /api/accessories") return send(res, 200, await loadData());

  if (route === "PUT /api/price") {
    const body = await readJson(req);
    const { name, price } = body;
    if (price !== null && !(Number.isInteger(price) && price >= 0 && price <= 10_000_000)) {
      throw new HttpError(400, "Price must be a whole number from 0 to 10,000,000, or null.");
    }
    return send(res, 200, await exclusive(async () => {
      const data = await loadData();
      findItem(data, name).price = price;
      await saveData(data);
      return data;
    }));
  }

  if (route === "PUT /api/alt") {
    const body = await readJson(req);
    const alt = typeof body.alt === "string" ? body.alt.trim() : "";
    if (alt.length < 1 || alt.length > 200) throw new HttpError(400, "Alt text must be 1 to 200 characters.");
    return send(res, 200, await exclusive(async () => {
      const data = await loadData();
      const item = findItem(data, body.name);
      if (!item.photo) throw new HttpError(400, "That item has no photo yet.");
      item.photo.alt = alt;
      await saveData(data);
      return data;
    }));
  }

  if (route === "POST /api/photo") {
    const name = url.searchParams.get("name");
    const altParam = url.searchParams.get("alt")?.trim();
    if (altParam && altParam.length > 200) throw new HttpError(400, "Alt text must be 200 characters or fewer.");
    if (!(req.headers["content-type"] || "").toLowerCase().startsWith("image/")) {
      throw new HttpError(415, "Content-Type must be an image type.");
    }
    findItem(await loadData(), name); // fail early, before reading the upload
    const declared = Number(req.headers["content-length"]);
    if (declared > MAX_PHOTO) throw new HttpError(413, "Photo is larger than 20 MB.");
    const bytes = await readBody(req, MAX_PHOTO);
    if (!bytes.length) throw new HttpError(400, "Empty upload.");
    const { out, size, dir } = await processPhoto(bytes);
    try {
      const file = `${slug(name)}-${stamp()}.webp`;
      const dest = path.join(PRODUCTS_DIR, file);
      await fs.mkdir(PRODUCTS_DIR, { recursive: true });
      await fs.copyFile(out, dest, fs.constants.COPYFILE_EXCL); // never overwrite
      return send(res, 200, await exclusive(async () => {
        const data = await loadData();
        const item = findItem(data, name);
        item.photo = { src: `/products/${file}`, alt: altParam || item.photo?.alt || name, w: size.w, h: size.h };
        await saveData(data);
        return data;
      }));
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }

  if (route === "PUT /api/photo-restore") {
    // undo support: put back a previous photo object (or no photo). Only files already in /products/ are accepted.
    const body = await readJson(req);
    const ph = body.photo;
    let photo = null;
    if (ph !== null) {
      const ok = ph && typeof ph === "object" && !Array.isArray(ph) &&
        typeof ph.src === "string" && /^\/products\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(ph.src) && !ph.src.includes("..") &&
        typeof ph.alt === "string" && ph.alt.trim().length >= 1 && ph.alt.trim().length <= 200 &&
        Number.isInteger(ph.w) && ph.w > 0 && ph.w <= 20000 && Number.isInteger(ph.h) && ph.h > 0 && ph.h <= 20000;
      if (!ok) throw new HttpError(400, "That photo cannot be restored.");
      const file = path.join(PRODUCTS_DIR, ph.src.slice("/products/".length));
      let st;
      try { st = await fs.stat(file); } catch { throw new HttpError(400, "That photo file no longer exists."); }
      if (!st.isFile()) throw new HttpError(400, "That photo file no longer exists.");
      photo = { src: ph.src, alt: ph.alt.trim(), w: ph.w, h: ph.h };
    }
    return send(res, 200, await exclusive(async () => {
      const data = await loadData();
      const item = findItem(data, body.name);
      item.photo = photo;
      await saveData(data);
      return data;
    }));
  }

  throw new HttpError(404, "Unknown API route.");
}

async function serveStatic(res, pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    throw new HttpError(400, "Bad path.");
  }
  if (rel.includes("\0")) throw new HttpError(400, "Bad path.");
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) throw new HttpError(403, "Forbidden.");
  let st;
  try {
    st = await fs.stat(file);
  } catch {
    throw new HttpError(404, "Not found.");
  }
  if (!st.isFile()) throw new HttpError(404, "Not found.");
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  send(res, 200, await fs.readFile(file), type);
}

const server = http.createServer(async (req, res) => {
  try {
    const host = (req.headers.host || "").toLowerCase();
    if (host !== `127.0.0.1:${PORT}` && host !== `localhost:${PORT}`) throw new HttpError(403, "Bad Host header.");
    const url = new URL(req.url || "/", `http://${host}`);
    const mutating = !["GET", "HEAD"].includes(req.method || "");
    const isForm = mutating && (url.pathname === "/login" || url.pathname === "/setup");
    if (mutating) checkOrigin(req);
    if (mutating && !isForm && req.headers["x-admin"] !== "1") throw new HttpError(403, "Missing X-Admin header.");

    const creds = await readAuth();
    const session = creds ? sessionOf(req) : null;
    if (await pageRoutes(req, res, url, creds, session) !== false) return;

    if (!creds || !session) {
      if (url.pathname.startsWith("/api/") || url.pathname === "/logout") {
        res.setHeader("Set-Cookie", clearCookie());
        return send(res, 401, { error: "Please log in again." });
      }
      return redirect(res, creds ? "/login" : "/setup");
    }
    if ((await handleAuthApi(req, res, url, creds, session)) !== false) return;

    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "Method not allowed.");
    if (url.pathname === "/") return send(res, 200, await fs.readFile(INDEX_FILE), TYPES[".html"]);
    return await serveStatic(res, url.pathname);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (e instanceof HttpError) return send(res, e.status, { error: e.message });
    console.error(e);
    send(res, 500, { error: "Something went wrong on the server." });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Accessories dashboard: http://127.0.0.1:${PORT}${HOST === "127.0.0.1" ? "" : ` (listening on ${HOST})`}`);
});
