// Commits changes to GitHub with the Git Data API. One call = one commit = one site rebuild.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const DATA_PATH = "src/data/accessories.json";
export const PRODUCTS_DIR = "public/products";

function cfg(env) {
  const repo = env.GITHUB_REPO || "Inocent24/smartphone-solutions";
  const branch = env.GITHUB_BRANCH || "main";
  const api = (env.GITHUB_API || "https://api.github.com").replace(/\/+$/, "");
  if (!env.GITHUB_TOKEN) throw new HttpError(500, "The dashboard is not set up yet (missing GITHUB_TOKEN).");
  return { repo, branch, api, token: env.GITHUB_TOKEN };
}

async function gh(c, method, path, body, accept = "application/vnd.github+json") {
  try {
    return await fetch(`${c.api}/repos/${c.repo}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${c.token}`,
        Accept: accept,
        "User-Agent": "smartphone-solutions-dashboard",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new HttpError(502, "Could not reach GitHub. Try again in a minute.");
  }
}

async function ok(res, what) {
  if (res.ok) return res;
  console.error(`GitHub ${what} failed: ${res.status}`);
  if (res.status === 401 || res.status === 403) {
    throw new HttpError(502, "GitHub refused the request. The access token may have expired. Ask your developer to renew it.");
  }
  throw new HttpError(502, `GitHub error while ${what} (${res.status}).`);
}

const toB64 = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

async function head(c) {
  const ref = await (await ok(await gh(c, "GET", `/git/ref/heads/${encodeURIComponent(c.branch)}`), "reading the branch")).json();
  const sha = ref.object.sha;
  const commit = await (await ok(await gh(c, "GET", `/git/commits/${sha}`), "reading the commit")).json();
  return { sha, tree: commit.tree.sha };
}

async function readJsonAt(c, ref) {
  const res = await ok(
    await gh(c, "GET", `/contents/${DATA_PATH}?ref=${encodeURIComponent(ref)}`, undefined, "application/vnd.github.raw+json"),
    "reading the accessories",
  );
  return JSON.parse(await res.text());
}

export async function readAccessories(env) {
  const c = cfg(env);
  return readJsonAt(c, c.branch);
}

export async function listProducts(env, ref) {
  const c = cfg(env);
  const res = await ok(await gh(c, "GET", `/contents/${PRODUCTS_DIR}?ref=${encodeURIComponent(ref)}`), "listing photos");
  return new Set((await res.json()).map((f) => f.name));
}

/**
 * mutate(data, { sha }) edits `data` in place and may return { files: [{ path, bytes }] } to add binary files.
 * It may throw HttpError for validation. If nothing changed no commit is made.
 */
export async function commitChange(env, message, mutate) {
  const c = cfg(env);
  for (let attempt = 0; attempt < 3; attempt++) {
    const h = await head(c);
    const data = await readJsonAt(c, h.sha);
    const before = JSON.stringify(data);
    const extra = (await mutate(data, { sha: h.sha })) || {};
    const files = extra.files || [];
    if (JSON.stringify(data) === before && !files.length) return data;
    const tree = [];
    const put = async (path, content, encoding) => {
      const blob = await (await ok(await gh(c, "POST", "/git/blobs", { content, encoding }), "uploading a file")).json();
      tree.push({ path, mode: "100644", type: "blob", sha: blob.sha });
    };
    for (const f of files) await put(f.path, toB64(f.bytes), "base64");
    await put(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf-8");
    const t = await (await ok(await gh(c, "POST", "/git/trees", { base_tree: h.tree, tree }), "building the tree")).json();
    const commit = await (await ok(await gh(c, "POST", "/git/commits", { message, tree: t.sha, parents: [h.sha] }), "committing")).json();
    const upd = await gh(c, "PATCH", `/git/refs/heads/${encodeURIComponent(c.branch)}`, { sha: commit.sha, force: false });
    if (upd.ok) return data;
    if (upd.status === 422 || upd.status === 409) continue; // someone else committed first: start again from the new head
    await ok(upd, "updating the branch");
  }
  throw new HttpError(409, "The website data changed at the same moment. Please try again.");
}
