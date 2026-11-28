// Tiny in-memory fake of the GitHub Git Data API, for testing the dashboard function without touching GitHub.
// Run: MOCK_PORT=8799 node scripts/mock-github.mjs   (seeds from src/data/accessories.json)
// GET /__state returns the commits it received. POST /__conflict makes the next ref update fail once (422).
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";

const PORT = Number(process.env.MOCK_PORT) || 8799;
const REPO = "Inocent24/smartphone-solutions";
const sha = (s) => crypto.createHash("sha1").update(s).digest("hex");

const blobs = new Map(); // sha -> Buffer
const trees = new Map(); // sha -> Map(path -> blobSha)
const commits = new Map(); // sha -> { tree, parents, message }
const received = [];
let conflictOnce = false;

const put = (buf) => { const s = sha(buf); blobs.set(s, buf); return s; };
const json0 = put(fs.readFileSync(new URL("../src/data/accessories.json", import.meta.url)));
const oldPhoto = put(Buffer.from("old-photo"));
const t0 = sha("tree0");
trees.set(t0, new Map([["src/data/accessories.json", json0], ["public/products/charger-adapter.webp", oldPhoto]]));
const c0 = sha("commit0");
commits.set(c0, { tree: t0, parents: [], message: "initial" });
let head = c0;

const read = async (req) => { const c = []; for await (const x of req) c.push(x); return Buffer.concat(c); };
const send = (res, status, body, type = "application/json") => { res.writeHead(status, { "Content-Type": type }); res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;
  if (p === "/__state") return send(res, 200, { head, received });
  if (p === "/__conflict") { conflictOnce = true; return send(res, 200, { ok: true }); }
  if (req.headers.authorization !== "Bearer test-token" && !p.startsWith("/__")) return send(res, 401, { message: "Bad credentials" });
  const pre = `/repos/${REPO}`;
  if (!p.startsWith(pre)) return send(res, 404, { message: "Not Found" });
  const r = p.slice(pre.length);
  const body = req.method === "GET" ? null : JSON.parse((await read(req)).toString() || "{}");
  let m;
  if (req.method === "GET" && r === "/git/ref/heads/main") return send(res, 200, { object: { sha: head } });
  if (req.method === "GET" && (m = /^\/git\/commits\/(\w+)$/.exec(r))) {
    const c = commits.get(m[1]);
    return c ? send(res, 200, { sha: m[1], tree: { sha: c.tree } }) : send(res, 404, {});
  }
  if (req.method === "GET" && r.startsWith("/contents/")) {
    const path = decodeURIComponent(r.slice("/contents/".length));
    const tree = trees.get(commits.get(url.searchParams.get("ref") === "main" ? head : url.searchParams.get("ref"))?.tree);
    if (!tree) return send(res, 404, {});
    if (tree.has(path)) return send(res, 200, blobs.get(tree.get(path)), "text/plain");
    const kids = [...tree.keys()].filter((k) => k.startsWith(path + "/")).map((k) => ({ name: k.slice(path.length + 1), type: "file" }));
    return kids.length ? send(res, 200, kids) : send(res, 404, {});
  }
  if (req.method === "POST" && r === "/git/blobs") {
    const buf = body.encoding === "base64" ? Buffer.from(body.content, "base64") : Buffer.from(body.content, "utf8");
    return send(res, 201, { sha: put(buf) });
  }
  if (req.method === "POST" && r === "/git/trees") {
    const t = new Map(trees.get(body.base_tree));
    for (const e of body.tree) t.set(e.path, e.sha);
    const s = sha(JSON.stringify([...t]));
    trees.set(s, t);
    return send(res, 201, { sha: s });
  }
  if (req.method === "POST" && r === "/git/commits") {
    const s = sha(JSON.stringify(body) + Date.now());
    commits.set(s, { tree: body.tree, parents: body.parents, message: body.message });
    return send(res, 201, { sha: s });
  }
  if (req.method === "PATCH" && r === "/git/refs/heads/main") {
    if (conflictOnce) {
      conflictOnce = false;
      // simulate someone else committing first
      const nc = sha("other" + Date.now());
      commits.set(nc, { ...commits.get(head), parents: [head], message: "someone else" });
      head = nc;
      return send(res, 422, { message: "Update is not a fast forward" });
    }
    const c = commits.get(body.sha);
    if (body.force || !c || c.parents[0] !== head) return send(res, 422, { message: "Update is not a fast forward" });
    head = body.sha;
    const tree = trees.get(c.tree);
    received.push({
      message: c.message,
      files: [...tree.keys()].filter((k) => tree.get(k) !== trees.get(commits.get(c.parents[0]).tree).get(k)),
      accessories: tree.get("src/data/accessories.json") && blobs.get(tree.get("src/data/accessories.json")).toString(),
    });
    return send(res, 200, { object: { sha: head } });
  }
  send(res, 404, { message: "Not Found" });
}).listen(PORT, "127.0.0.1", () => console.log(`mock github on ${PORT}`));
