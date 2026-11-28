// Login and session helpers for the Cloudflare Pages dashboard. WebCrypto only (no Node APIs).
const enc = new TextEncoder();

export const COOKIE = "ss_dash";
export const SESSION_SECONDS = 12 * 60 * 60;
export const PBKDF2_ITERATIONS = 100000; // Cloudflare Workers allow at most 100000

const b64 = (bytes) => {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
};
const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
const toUrl = (s) => s.split("+").join("-").split("/").join("_").split("=").join("");
const fromUrl = (s) => s.split("-").join("+").split("_").join("/");
const b64url = (bytes) => toUrl(b64(bytes));

export async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

export async function makeHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(hash)}`;
}

export function equalBytes(a, b) {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

// Always does the full PBKDF2 so a wrong username takes as long as a wrong password.
export async function checkLogin(env, username, password) {
  let iterations = PBKDF2_ITERATIONS, salt = new Uint8Array(16), expected = new Uint8Array(32), wellFormed = false;
  const parts = String(env.DASHBOARD_PASSWORD_HASH || "").split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2") {
    try {
      const it = Number(parts[1]);
      if (Number.isInteger(it) && it >= 1000 && it <= PBKDF2_ITERATIONS) {
        iterations = it; salt = unb64(parts[2]); expected = unb64(parts[3]); wellFormed = true;
      }
    } catch { /* malformed hash: nobody can log in */ }
  }
  const got = await pbkdf2(String(password), salt, iterations);
  const hashOk = equalBytes(got, expected);
  const nameOk = equalBytes(enc.encode(String(username)), enc.encode(String(env.DASHBOARD_USER || "")));
  return wellFormed && hashOk && nameOk;
}

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}

export async function makeSession(env, username) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const body = `${exp}.${b64url(enc.encode(username))}`;
  return `${body}.${b64url(await hmac(env.SESSION_SECRET, body))}`;
}

export async function readSession(env, request) {
  const raw = (request.headers.get("Cookie") || "").split(";").map((p) => p.trim()).find((p) => p.startsWith(COOKIE + "="));
  if (!raw || !env.SESSION_SECRET) return null;
  const parts = raw.slice(COOKIE.length + 1).split(".");
  if (parts.length !== 3) return null;
  try {
    const body = `${parts[0]}.${parts[1]}`;
    if (!equalBytes(unb64(fromUrl(parts[2])), await hmac(env.SESSION_SECRET, body))) return null;
    if (!(Number(parts[0]) > Date.now() / 1000)) return null;
    const username = new TextDecoder().decode(unb64(fromUrl(parts[1])));
    if (username !== env.DASHBOARD_USER) return null;
    return { username };
  } catch { return null; }
}

export const sessionCookie = (token, secure) =>
  `${COOKIE}=${token}; HttpOnly;${secure ? " Secure;" : ""} SameSite=Strict; Path=/admin; Max-Age=${SESSION_SECONDS}`;
export const clearCookie = (secure) =>
  `${COOKIE}=; HttpOnly;${secure ? " Secure;" : ""} SameSite=Strict; Path=/admin; Max-Age=0`;
