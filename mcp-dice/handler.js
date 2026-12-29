// A minimal stateless MCP server (Streamable HTTP, JSON responses) with one tool.
const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const MAX_SIDES = 1000000;

const TOOL = {
  name: "roll_dice",
  description: "Roll one die with the given number of sides.",
  inputSchema: {
    type: "object",
    properties: { sides: { type: "integer", minimum: 2, maximum: MAX_SIDES } },
    required: ["sides"],
  },
};

function reply(status, message) {
  return {
    status,
    headers: [{ name: "content-type", value: new TextEncoder().encode("application/json") }],
    body: { tag: "text", val: message === null ? "" : JSON.stringify(message) },
  };
}

const result = (id, value) => reply(200, { jsonrpc: "2.0", id, result: value });
const failure = (status, id, code, message) =>
  reply(status, { jsonrpc: "2.0", id, error: { code, message } });

function callTool(id, params) {
  if (params?.name !== TOOL.name) return failure(200, id, -32602, "Unknown tool");
  const sides = params.arguments?.sides;
  if (!Number.isInteger(sides) || sides < 2 || sides > MAX_SIDES) {
    const text = `sides must be an integer from 2 to ${MAX_SIDES}`;
    return result(id, { content: [{ type: "text", text }], isError: true });
  }
  const roll = 1 + Math.floor(Math.random() * sides);
  return result(id, { content: [{ type: "text", text: `Rolled a d${sides}: ${roll}` }] });
}

export async function handle(request, env) {
  if (request.path !== "/mcp") return reply(404, { error: "not found" });
  if (request.method !== "POST") return reply(405, { error: "method not allowed" });

  let message;
  try {
    message = JSON.parse(request.bodyText);
  } catch {
    return failure(400, null, -32700, "Parse error");
  }
  if (!message || typeof message.method !== "string") {
    return failure(400, null, -32600, "Invalid request");
  }
  // Notifications have no id and get no response body.
  if (message.id === undefined) return reply(202, null);

  const { id, method, params } = message;
  switch (method) {
    case "initialize": {
      const asked = params?.protocolVersion;
      return result(id, {
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "dice", version: "1.0.0" },
      });
    }
    case "ping":
      return result(id, {});
    case "tools/list":
      return result(id, { tools: [TOOL] });
    case "tools/call":
      return callTool(id, params);
    default:
      return failure(200, id, -32601, "Method not found");
  }
}
