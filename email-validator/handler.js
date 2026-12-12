const LIMIT = 10;
const WINDOW_MS = 60000;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
  "access-control-expose-headers": "retry-after, x-ratelimit-remaining, x-ratelimit-scope",
};

function reply(status, data, extra = {}) {
  const enc = new TextEncoder();
  const headers = { ...CORS, "cache-control": "no-store", ...extra };
  if (data !== null) headers["content-type"] = "application/json";
  return {
    status,
    headers: Object.entries(headers).map(([name, value]) => ({ name, value: enc.encode(value) })),
    body: { tag: "text", val: data === null ? "" : JSON.stringify(data) },
  };
}

function header(request, wanted) {
  const found = request.headers.find((h) => h.name.toLowerCase() === wanted);
  return found ? new TextDecoder().decode(found.value).trim() : "";
}

// Returns the decoded value, or null if absent or badly encoded.
function queryParam(query, wanted) {
  for (const pair of (query || "").split("&")) {
    const eq = pair.indexOf("=");
    const key = eq < 0 ? pair : pair.slice(0, eq);
    if (key !== wanted) continue;
    try {
      return decodeURIComponent((eq < 0 ? "" : pair.slice(eq + 1)).replace(/\+/g, " "));
    } catch {
      return null;
    }
  }
  return null;
}

function isValid(email) {
  if (email.length > 254) return false;
  const at = email.lastIndexOf("@");
  if (at < 1) return false;
  const local = email.slice(0, at);
  const labels = email.slice(at + 1).split(".");
  if (local.length > 64) return false;
  if (!/^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*$/.test(local)) return false;
  if (labels.length < 2) return false;
  if (!labels.every((l) => /^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(l))) return false;
  return /[A-Za-z]/.test(labels[labels.length - 1]);
}

// Fixed one-minute window. KV has no atomic increment, so parallel bursts can slip past.
async function hit(kv, ip, now) {
  const window = String(Math.floor(now / WINDOW_MS)).padStart(12, "0");
  const key = "rl:" + window + ":" + ip;
  const count = (await kv.get(key)) || 0;
  if (count >= LIMIT) return { allowed: false, remaining: 0 };
  await kv.put(key, count + 1);
  if (count === 0) await prune(kv, window);
  return { allowed: true, remaining: LIMIT - count - 1 };
}

// Delete counters from past minutes so storage does not fill up.
async function prune(kv, window) {
  try {
    const { keys } = await kv.list({ prefix: "rl:", limit: 20 });
    for (const key of keys) {
      if (key.slice(3, 15) < window) await kv.delete(key);
    }
  } catch {
    // Cleanup is best effort.
  }
}

export async function handle(request, env) {
  if (request.path !== "/validate") return reply(404, { error: "not found" });
  if (request.method === "OPTIONS") return reply(204, null);
  if (request.method !== "GET") return reply(405, { error: "method not allowed" }, { allow: "GET, OPTIONS" });

  const now = Date.now();
  const ip = header(request, "cf-connecting-ip").slice(0, 64);
  let limit;
  try {
    limit = await hit(env.kv, ip || "shared", now);
  } catch {
    return reply(503, { error: "temporarily unavailable" }, { "retry-after": "5" });
  }
  const info = {
    "x-ratelimit-remaining": String(limit.remaining),
    "x-ratelimit-scope": ip ? "ip" : "shared",
  };
  if (!limit.allowed) {
    const wait = Math.ceil((WINDOW_MS - (now % WINDOW_MS)) / 1000);
    return reply(429, { error: "rate limit exceeded" }, { ...info, "retry-after": String(wait) });
  }

  const email = queryParam(request.query, "email");
  if (!email) return reply(400, { error: "email is required" }, info);
  return reply(200, { email, valid: isValid(email) }, info);
}
