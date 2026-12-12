export async function handle(request, env) {
  const match = /^\/weather\/([^/]+)$/.exec(request.path);
  if (request.method !== "GET" || !match) return json(404, { error: "not found" });

  let city;
  try {
    city = decodeURIComponent(match[1]).trim();
  } catch {
    return json(404, { error: "unknown city" });
  }
  if (!city) return json(404, { error: "unknown city" });

  try {
    const geo = await getJson(
      "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1",
    );
    // Open-Meteo omits "results" entirely when nothing matches.
    if (geo.results === undefined && typeof geo.generationtime_ms === "number") {
      return json(404, { error: "unknown city" });
    }
    if (!Array.isArray(geo.results)) throw new Error("bad geocoding response");
    if (geo.results.length === 0) return json(404, { error: "unknown city" });

    const place = geo.results[0];
    if (!Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) {
      throw new Error("bad coordinates");
    }
    const forecast = await getJson(
      "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
        "&longitude=" + place.longitude + "&current=temperature_2m",
    );
    const tempC = forecast.current?.temperature_2m;
    if (!Number.isFinite(tempC)) throw new Error("bad forecast response");

    return json(200, { city: typeof place.name === "string" ? place.name : city, tempC });
  } catch {
    return json(502, { error: "upstream failure" });
  }
}

async function getJson(url) {
  const response = await fetch(url);
  if (response.status !== 200) throw new Error("upstream status " + response.status);
  const data = await response.json();
  if (data === null || typeof data !== "object") throw new Error("upstream body not an object");
  return data;
}

function json(status, value) {
  return {
    status,
    headers: [{ name: "content-type", value: new TextEncoder().encode("application/json") }],
    body: { tag: "text", val: JSON.stringify(value) },
  };
}
