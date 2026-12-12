# Standup reminder

`POST /standup` posts "Standup time" to Slack. nosrc has no scheduler, so something else must call it.

## Set up
- Add secrets `SLACK_WEBHOOK_URL` and `TRIGGER_TOKEN`.
- Allow `hooks.slack.com` (Starter or Pro).
- Schedule a daily call at 09:00 UTC with `X-Trigger-Token: <token>`.

## Know before using
- Verification does not cover a successful post. Call it once to test; this sends a real message.
