# nosrc examples

Small apps for [nosrc.io](https://nosrc.io). Each folder has a `SPEC.md`, a `handler.js` and a README.

| Example | Shows |
|---|---|
| [stripe-webhook](stripe-webhook) | Signature verification, storage |
| [weather-proxy](weather-proxy) | Outbound requests |
| [contact-form](contact-form) | CORS, forms, admin token |
| [url-shortener](url-shortener) | Redirects, admin token |
| [standup-reminder](standup-reminder) | Secrets, Slack webhook |
| [email-validator](email-validator) | Public API, rate limiting |
| [mcp-dice](mcp-dice) | An MCP server with one tool |

## Deploy
Ask an agent connected to the nosrc MCP server (`https://mcp.nosrc.io`) to deploy a folder's `SPEC.md` and `handler.js`, then follow that folder's README. Never paste secrets into chat.

## Good to know
nosrc removes the `Authorization` and `Cookie` headers before your handler sees a request, so these examples use custom headers such as `X-Admin-Token`.

Passing verification proves only the cases in `SPEC.md`.
