# Email validation API

`GET /validate?email=` checks email syntax, callable from any origin, with a per-visitor limit of 10 requests a minute.

## Set up
- No secrets or outbound hosts.

## Know before using
- The limit is best effort: parallel requests can get through, because storage has no atomic increment.
- It identifies visitors by `cf-connecting-ip`, which has not been confirmed on the live service. Check that `x-ratelimit-scope` returns `ip`.
- Syntax only; no DNS or mailbox lookup.
