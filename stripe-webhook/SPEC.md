# Stripe webhook receiver

Secrets: STRIPE_WEBHOOK_SECRET, ADMIN_TOKEN (X-Admin-Token header, for reading events).
Stripe-Signature is t=<unix>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">, at most 5 minutes old.
Each event is stored once by its id.

Verification cannot produce a fresh timestamp, so it does not cover accepting, storing or
de-duplicating an event. Send a test event from Stripe to check those.

## Endpoints
### POST /webhook
- Response 200
- Response 400
- Response 500

### GET /events/:id
- Response 200
- Response 401
- Response 404

## Verification
### POST /webhook
- Header: Stripe-Signature=t=1700000000,v1=04733bfc37d84562f00aa0d6fc0176807f83d037023259d7bc7af236f89d0bf2
- Request body: {"id":"evt_verify_1","type":"invoice.paid"}
- Response 400
- JSONPath: $.error = "stale_timestamp"

### POST /webhook
- Header: Stripe-Signature=t=1700000000,v1=0000000000000000000000000000000000000000000000000000000000000000
- Request body: {"id":"evt_verify_1","type":"invoice.paid"}
- Response 400
- JSONPath: $.error = "invalid_signature"

### POST /webhook
- Request body: {"id":"evt_verify_1","type":"invoice.paid"}
- Response 400

### GET /events/evt_does_not_exist
- Response 401

### GET /events/evt_does_not_exist
- Header: x-admin-token=nosrc-verification-secret
- Response 404
