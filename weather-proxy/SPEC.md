# city-weather

Current temperature for a city, looked up through Open-Meteo.

## Endpoints
### GET /weather/:city
- Response 200
- Response 404
- Response 502

## Verification
### GET /weather/London
- Response 502
- Response header: content-type=application/json
- JSONPath: $.error = "upstream failure"
