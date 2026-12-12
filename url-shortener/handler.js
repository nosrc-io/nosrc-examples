const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const enc = new TextEncoder();

function reply(status, data, extra = {}) {
  const headers = { "content-type": "application/json", "cache-control": "no-store", ...extra };
  return {
    status,
    headers: Object.entries(headers).map(([name, value]) => ({ name, value: enc.encode(value) })),
    body: { tag: "text", val: JSON.stringify(data) },
  };
}

function header(request, wanted) {
  const h = request.headers.find((x) => x.name.toLowerCase() === wanted);
  return h ? new TextDecoder().decode(h.value) : null;
}

function same(a, b) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ (y[i % y.length] || 0);
  return diff === 0;
}

function newCode() {
  let code = "";
  while (code.length < 8) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) {
      // 248 = 4 * 62, rejecting higher bytes avoids modulo bias
      if (byte < 248 && code.length < 8) code += ALPHABET[byte % 62];
    }
  }
  return code;
}

function httpUrl(text) {
  if (text === null) return null;
  try {
    const { url } = JSON.parse(text);
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
    const href = new URL(url).href;
    return href.length <= 2048 ? href : null;
  } catch {
    return null;
  }
}

async function create(request, env) {
  const token = await env.secrets.get("ADMIN_TOKEN");
  const auth = header(request, "x-admin-token");
  if (!token || auth === null || !same(auth, token)) {
    return reply(401, { error: "unauthorized" });
  }
  const url = httpUrl(request.bodyText);
  if (url === null) return reply(400, { error: "body must be {\"url\": \"http(s)://...\"}" });

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = newCode();
    if ((await env.kv.get("link:" + code)) !== null) continue;
    await env.kv.put("link:" + code, url);
    return reply(201, { code });
  }
  throw new Error("could not allocate a code");
}

export async function handle(request, env) {
  if (request.method === "POST" && request.path === "/links") {
    return create(request, env);
  }
  const match = request.method === "GET" && /^\/l\/([A-Za-z0-9]{8})$/.exec(request.path);
  if (match) {
    const url = await env.kv.get("link:" + match[1]);
    if (url !== null) return reply(302, {}, { location: url });
  }
  return reply(404, { error: "not found" });
}
