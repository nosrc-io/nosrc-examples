# MCP dice server

An MCP server running as a nosrc app. `POST /mcp` offers one tool, `roll_dice`.

## Connect
In Claude Code, with your app's URL:

```
claude mcp add --transport http dice https://nosrc.app/a/<slug>/mcp
```

On the anonymous trial (`https://mcp.nosrc.io/try`), use the trial URL and send the trial key:

```
claude mcp add --transport http dice https://nosrc.app/try/<trial-id>/mcp --header "X-Nosrc-Trial-Key: <key>"
```

## Know before using
- A deployed app (not a trial) has no access control: anyone with the URL can call it. Add your own check before exposing anything that matters.
- The JSON-RPC is written by hand because nosrc rejects imports, so there is no MCP SDK.
- Stateless: no sessions, streaming or server-to-client messages.
- Trials last 1 hour and allow 100 requests in total, 30 per minute. Connecting uses several. Browser-based MCP clients do not work on a trial.
