# MCP dice server

POST /mcp is a stateless MCP server (Streamable HTTP with JSON responses) with one tool, roll_dice(sides). It handles initialize, ping, tools/list and tools/call, returns 202 for notifications, and is written without imports. GET /mcp returns 405 because there is no server-to-client stream.

## Endpoints
### POST /mcp
- Response 200
- Response 202
- Response 400

### GET /mcp
- Response 405

## Verification
### POST /mcp
- Header: content-type=application/json
- Request body: {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}
- Response 200
- JSONPath: $.result.serverInfo.name = "dice"

### POST /mcp
- Header: content-type=application/json
- Request body: {"jsonrpc":"2.0","method":"notifications/initialized"}
- Response 202

### POST /mcp
- Header: content-type=application/json
- Request body: {"jsonrpc":"2.0","id":2,"method":"tools/list"}
- Response 200
- Body contains: roll_dice

### POST /mcp
- Header: content-type=application/json
- Request body: {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"roll_dice","arguments":{"sides":20}}}
- Response 200
- Body contains: Rolled a d20

### POST /mcp
- Header: content-type=application/json
- Request body: not json
- Response 400

### GET /mcp
- Response 405
