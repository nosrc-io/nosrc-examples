# URL shortener

`POST /links` creates a short code; `GET /l/:code` redirects.

## Set up
- Add secret `ADMIN_TOKEN`.
- Create with `X-Admin-Token: <token>` and body `{"url":"https://..."}`. The link is `<app URL>/l/<code>`.

## Know before using
- There is no delete or expiry.
