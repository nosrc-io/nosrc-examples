const PAGE = 40; // list + 40 gets + 1 secret read stays under 50 storage calls per request
const MAX_BODY = 16384;

export async function handle(request, env) {
  const { method, path } = request;
  if (path === "/submit") {
    if (method === "OPTIONS") return reply(204, null, true);
    if (method === "POST") return submit(request, env);
  }
  if (path === "/submissions" && method === "GET") return list(request, env);
  return reply(404, { error: "not found" });
}

function reply(status, data, cors) {
  const headers = { "cache-control": "no-store" };
  if (data !== null) headers["content-type"] = "application/json";
  if (cors) {
    headers["access-control-allow-origin"] = "*";
    headers["access-control-allow-methods"] = "POST, OPTIONS";
    headers["access-control-allow-headers"] = "content-type";
    headers["access-control-max-age"] = "86400";
  }
  const enc = new TextEncoder();
  return {
    status,
    headers: Object.entries(headers).map(([name, v]) => ({ name, value: enc.encode(v) })),
    body: { tag: "text", val: data === null ? "" : JSON.stringify(data) },
  };
}

function header(request, wanted) {
  const h = request.headers.find((x) => x.name.toLowerCase() === wanted);
  return h ? new TextDecoder().decode(h.value) : "";
}

function parseForm(text) {
  const out = Object.create(null);
  const dec = (s) => decodeURIComponent(s.replace(/\+/g, " "));
  for (const pair of text.split("&")) {
    const i = pair.indexOf("=");
    if (i > 0) out[dec(pair.slice(0, i))] = dec(pair.slice(i + 1));
  }
  return out;
}

async function submit(request, env) {
  if (request.body.length > MAX_BODY) return reply(413, { error: "body too large" }, true);
  const type = header(request, "content-type").split(";")[0].trim().toLowerCase();
  let data = null;
  try {
    if (type === "application/json") data = JSON.parse(request.bodyText);
    else if (type === "application/x-www-form-urlencoded") data = parseForm(request.bodyText || "");
  } catch {
    data = null;
  }
  const clean = (v) => (typeof v === "string" ? v.trim() : "");
  const email = clean(data && data.email);
  const message = clean(data && data.message);
  if (!email || !message) return reply(400, { error: "email and message are required" }, true);

  // Inverted timestamp so that newer keys sort first.
  const now = Date.now();
  const id = String(1e14 - now).padStart(15, "0") + "-" + Math.random().toString(36).slice(2, 10);
  try {
    await env.kv.put("sub:" + id, { id, email, message, createdAt: new Date(now).toISOString() });
  } catch {
    return reply(503, { error: "could not save, try again later" }, true);
  }
  return reply(201, { ok: true, id }, true);
}

// Compares without stopping at the first differing character.
function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return diff === 0;
}

async function list(request, env) {
  const token = await env.secrets.get("ADMIN_TOKEN");
  if (!token || !same(header(request, "x-admin-token"), token)) {
    return reply(401, { error: "unauthorized" });
  }
  let cursor;
  try {
    const m = /(?:^|&)cursor=([^&]*)/.exec(request.query || "");
    if (m && m[1]) cursor = decodeURIComponent(m[1]);
  } catch {
    return reply(400, { error: "bad cursor" });
  }
  try {
    const page = await env.kv.list({ prefix: "sub:", limit: PAGE, cursor });
    const rows = await Promise.all(page.keys.map((k) => env.kv.get(k)));
    return reply(200, { submissions: rows.filter(Boolean), cursor: page.cursor });
  } catch {
    return reply(503, { error: "could not read, try again later" });
  }
}
