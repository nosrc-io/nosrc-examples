const reply = (status, obj) => ({
  status,
  headers: [{ name: "content-type", value: new TextEncoder().encode("application/json") }],
  body: { tag: "text", val: JSON.stringify(obj) },
});

export async function handle(request, env) {
  if (request.method !== "POST" || request.path !== "/standup") return reply(404, { error: "not found" });
  const token = await env.secrets.get("TRIGGER_TOKEN");
  if (!token) return reply(503, { error: "TRIGGER_TOKEN is not set" });
  const header = request.headers.find((h) => h.name.toLowerCase() === "x-trigger-token");
  if (!header || new TextDecoder().decode(header.value) !== token) return reply(401, { error: "unauthorized" });
  const url = await env.secrets.get("SLACK_WEBHOOK_URL");
  if (!url || !url.startsWith("https://hooks.slack.com/")) {
    return reply(503, { error: "SLACK_WEBHOOK_URL is not set or is not a Slack webhook" });
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Standup time" }),
    });
    if (res.status !== 200) {
      return reply(502, { error: "post failed", status: res.status, reason: res.headers.get("x-nosrc-error") });
    }
  } catch {
    return reply(502, { error: "post failed" });
  }
  return reply(200, { posted: true });
}
