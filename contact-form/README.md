# Contact form backend

`POST /submit` accepts JSON or URL-encoded `email` and `message` from a browser. `GET /submissions` lists them.

## Set up
- Add secret `ADMIN_TOKEN`.
- List with `X-Admin-Token: <token>`. Follow `cursor` for more.

## Know before using
- No spam protection.
- Send `URLSearchParams` or JSON from the browser; `FormData` (multipart) is rejected.
