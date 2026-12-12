# Standup reminder
Posts "Standup time" to a Slack incoming webhook when called with the trigger token.
nosrc does not schedule; an external scheduler must call this daily at 09:00 UTC.
Secrets: SLACK_WEBHOOK_URL, TRIGGER_TOKEN. Egress host: hooks.slack.com.

## Endpoints
### POST /standup
- Response 200
- Response 401
- Response 502
- Response 503

## Verification
### POST /standup
- Header: x-trigger-token=nosrc-verification-secret
- Response 503

### POST /standup
- Header: x-trigger-token=wrong
- Response 401
