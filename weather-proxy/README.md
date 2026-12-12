# Weather proxy

`GET /weather/:city` returns the current temperature from Open-Meteo.

## Set up
- Allow `geocoding-api.open-meteo.com` and `api.open-meteo.com` for the app (Starter or Pro).

## Know before using
- Verification only covers the upstream-failure (502) case, because verification fetches return a fixed non-JSON response. Try a real city after deploying.
- No caching or authentication, so anyone can use up your outbound quota.
