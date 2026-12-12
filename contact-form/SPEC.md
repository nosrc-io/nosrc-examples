# Contact form backend

POST /submit stores a contact-form message (JSON or application/x-www-form-urlencoded, fields email and message) and is callable from any browser origin. GET /submissions returns stored messages to the holder of the ADMIN_TOKEN secret (X-Admin-Token header), 40 per page; pass ?cursor=<cursor> until cursor is null to read all of them.

## Endpoints
### POST /submit
- Response 201
- Response 400
- Response 413
- Response 503

### OPTIONS /submit
- Response 204

### GET /submissions
- Response 200
- Response 400
- Response 401
- Response 503

## Verification
### POST /submit
- Header: content-type=application/json
- Request body: {"email":"verify@example.com","message":"json check"}
- Response 201
- Response header: access-control-allow-origin=*
- JSONPath: $.ok = true

### POST /submit
- Header: content-type=application/x-www-form-urlencoded
- Request body: email=verify%40example.com&message=form+check
- Response 201
- JSONPath: $.ok = true

### POST /submit
- Header: content-type=application/json
- Request body: {"email":"verify@example.com"}
- Response 400
- Response header: access-control-allow-origin=*

### POST /submit
- Header: content-type=application/x-www-form-urlencoded
- Request body: message=no+email
- Response 400

### OPTIONS /submit
- Response 204
- Response header: access-control-allow-origin=*
- Response header: access-control-allow-headers=content-type

### GET /submissions
- Response 401

### GET /submissions
- Header: x-admin-token=wrong-token
- Response 401

### GET /submissions
- Header: x-admin-token=nosrc-verification-secret
- Response 200
- Body contains: submissions
