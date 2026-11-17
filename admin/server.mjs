// Local-only accessories dashboard server. Node built-ins only. Run with `npm run admin`.
import http from "node:http";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_FILE = path.join(ROOT, "src", "data", "accessories.json");
const INDEX_FILE = path.join(ROOT, "admin", "index.html");
const PRODUCTS_DIR = path.join(PUBLIC_DIR, "products");
const CWEBP = "/usr/local/bin/cwebp";
const PORT = Number(process.env.ADMIN_PORT) || 4400;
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

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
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
    if (mutating && req.headers["x-admin"] !== "1") throw new HttpError(403, "Missing X-Admin header.");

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

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Accessories dashboard: http://127.0.0.1:${PORT}`);
});
