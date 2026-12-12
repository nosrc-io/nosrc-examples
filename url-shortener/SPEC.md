# URL shortener

Create short links (admin only) and redirect them. Needs the secret ADMIN_TOKEN, sent in the X-Admin-Token header; without it every create is refused.

## Endpoints
### POST /links
- Response 201
- Response 400
- Response 401

### GET /l/:code
- Response 302
- Response 404

## Verification
### POST /links
- Header: x-admin-token=nosrc-verification-secret
- Request body: {"url":"https://example.com/page?q=1"}
- Response 201
- Response header: content-type=application/json
- Body contains: "code"

### POST /links
- Request body: {"url":"https://example.com/"}
- Response 401

### POST /links
- Header: x-admin-token=wrong-token
- Request body: {"url":"https://example.com/"}
- Response 401

### POST /links
- Header: x-admin-token=nosrc-verification-secret
- Request body: {"url":"javascript:alert(1)"}
- Response 400

### POST /links
- Header: x-admin-token=nosrc-verification-secret
- Request body: {"url":"ftp://example.com/file"}
- Response 400

### POST /links
- Header: x-admin-token=nosrc-verification-secret
- Request body: not json
- Response 400

### GET /l/missing1
- Response 404
