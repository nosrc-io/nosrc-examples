# Email validation API

Public, browser-callable email syntax check. CORS is open to any origin.
Syntax only: no DNS or mailbox lookup.
Limit: 10 GET /validate requests per visitor IP per clock minute (400s count too).
Over the limit: 429 with Retry-After. If the limiter storage fails: 503.

## Endpoints
### GET /validate
- Response 200
- Response 400
- Response 429
- Response 503

### OPTIONS /validate
- Response 204

## Verification
### GET /validate?email=ann%40example.com
- Header: cf-connecting-ip=192.0.2.1
- Response 200
- Response header: access-control-allow-origin=*
- JSONPath: $.email = "ann@example.com"
- JSONPath: $.valid = true

### GET /validate?email=ann%2Btag%40mail.example.co.uk
- Header: cf-connecting-ip=192.0.2.2
- Response 200
- JSONPath: $.email = "ann+tag@mail.example.co.uk"
- JSONPath: $.valid = true

### GET /validate?email=not-an-email
- Header: cf-connecting-ip=192.0.2.3
- Response 200
- JSONPath: $.email = "not-an-email"
- JSONPath: $.valid = false

### GET /validate?email=a..b%40example.com
- Header: cf-connecting-ip=192.0.2.4
- Response 200
- JSONPath: $.valid = false

### GET /validate
- Header: cf-connecting-ip=192.0.2.5
- Response 400
- Response header: access-control-allow-origin=*

### GET /validate?email=
- Header: cf-connecting-ip=192.0.2.6
- Response 400

### OPTIONS /validate
- Response 204
- Response header: access-control-allow-origin=*
