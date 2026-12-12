const enc = new TextEncoder();
const TOLERANCE_SECONDS = 300;

function reply(status, value) {
  return {
    status,
    headers: [{ name: "content-type", value: enc.encode("application/json") }],
    body: { tag: "text", val: JSON.stringify(value) },
  };
}

function header(request, name) {
  const h = request.headers.find((x) => x.name.toLowerCase() === name);
  return h ? new TextDecoder().decode(h.value) : null;
}

async function verify(sigHeader, body, secret) {
  if (!sigHeader) return "invalid";
  let t = null;
  const sigs = [];
  for (const part of sigHeader.split(",")) {
    const i = part.indexOf("=");
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k === "t") t = v;
    else if (k === "v1" && /^[0-9a-fA-F]{64}$/.test(v)) sigs.push(v);
  }
  if (t === null || !/^\d+$/.test(t) || sigs.length === 0) return "invalid";
  const prefix = enc.encode(t + ".");
  const signed = new Uint8Array(prefix.length + body.length);
  signed.set(prefix);
  signed.set(body, prefix.length);
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const hex of sigs) {
    const bytes = Uint8Array.from(hex.match(/../g), (x) => parseInt(x, 16));
    if (await crypto.subtle.verify("HMAC", key, bytes, signed)) {
      return Math.abs(Date.now() / 1000 - Number(t)) <= TOLERANCE_SECONDS ? "ok" : "stale";
    }
  }
  return "invalid";
}

export async function handle(request, env) {
  if (request.method === "POST" && request.path === "/webhook") {
    const secret = await env.secrets.get("STRIPE_WEBHOOK_SECRET");
    if (!secret) return reply(500, { error: "secret_not_configured" });
    const result = await verify(header(request, "stripe-signature"), request.body, secret);
    if (result !== "ok") {
      return reply(400, { error: result === "stale" ? "stale_timestamp" : "invalid_signature" });
    }
    let event;
    try {
      event = JSON.parse(request.bodyText);
    } catch {
      return reply(400, { error: "invalid_json" });
    }
    const id = event && event.id;
    if (typeof id !== "string" || !id || enc.encode("event:" + id).length > 512) {
      return reply(400, { error: "invalid_event_id" });
    }
    if ((await env.kv.get("event:" + id)) !== null) return reply(200, { duplicate: true });
    await env.kv.put("event:" + id, event);
    return reply(200, { received: true });
  }

  const m = request.method === "GET" && /^\/events\/([^/]+)$/.exec(request.path);
  if (m) {
    const token = await env.secrets.get("ADMIN_TOKEN");
    if (!token || header(request, "x-admin-token") !== token) return reply(401, { error: "unauthorized" });
    let id;
    try {
      id = decodeURIComponent(m[1]);
    } catch {
      return reply(404, { error: "not_found" });
    }
    const key = "event:" + id;
    if (enc.encode(key).length > 512) return reply(404, { error: "not_found" });
    const event = await env.kv.get(key);
    return event === null ? reply(404, { error: "not_found" }) : reply(200, event);
  }
  return reply(404, { error: "not_found" });
}
