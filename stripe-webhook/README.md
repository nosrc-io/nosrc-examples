# Stripe webhook receiver

Checks Stripe signatures, stores each event once, and lets you read events back.

## Set up
- Add secrets `STRIPE_WEBHOOK_SECRET` (the endpoint signing secret) and `ADMIN_TOKEN` in the dashboard.
- Point Stripe at `<app URL>/webhook`.
- Read an event: `GET <app URL>/events/<id>` with `X-Admin-Token`.

## Know before using
- Verification cannot make a fresh signature, so it does not cover accepting, storing or de-duplicating events. Send a test event.
- Two simultaneous deliveries of one event can both be treated as new.
- Events whose JSON is over 64 KB cannot be stored.
