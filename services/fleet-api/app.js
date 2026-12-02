// fleet-api — tracks trucks, fleet utilisation and the nearest available truck. Depends on @ft/geo-utils.
const { roadDistanceKm } = require("@ft/geo-utils");

const VERSION = process.env.APP_VERSION || "dev";

const vehicles = [
  { id: "TRK-01", reg: "MH-12-AB-1234", status: "AVAILABLE", position: { lat: 18.5204, lng: 73.8567 } },
  { id: "TRK-02", reg: "DL-01-CD-5678", status: "ON_TRIP", position: { lat: 28.7041, lng: 77.1025 } },
  { id: "TRK-03", reg: "KA-05-EF-9012", status: "AVAILABLE", position: { lat: 12.9716, lng: 77.5946 } },
];

const routes = [
  [/^\/health\/ready$/, () => ({ status: 200, body: { status: "ok" } })],
  [/^\/api\/version$/, () => ({ status: 200, body: { service: "fleet-api", version: VERSION } })],
  [/^\/api\/vehicles$/, () => ({ status: 200, body: { vehicles } })],
  [/^\/api\/vehicles\/utilisation$/, () => {
    const onTrip = vehicles.filter((v) => v.status === "ON_TRIP").length;
    return { status: 200, body: { total: vehicles.length, onTrip, available: vehicles.length - onTrip,
      utilisationPct: Math.round((onTrip / vehicles.length) * 100) } };
  }],
  [/^\/api\/vehicles\/nearest$/, (_m, query) => {
    const lat = Number(query.get("lat"));
    const lng = Number(query.get("lng"));
    if (Number.isNaN(lat) || Number.isNaN(lng) || !query.has("lat") || !query.has("lng")) {
      return { status: 400, body: { error: "lat and lng are required" } };
    }
    const ranked = vehicles
      .filter((v) => v.status === "AVAILABLE")
      .map((v) => ({ id: v.id, reg: v.reg, distanceKm: roadDistanceKm({ lat, lng }, v.position) }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
    return { status: 200, body: ranked[0] };
  }],
];

async function handle(req) {
  const [path, qs = ""] = req.url.split("?");
  const query = new URLSearchParams(qs);
  for (const [pattern, handler] of routes) {
    const m = req.method === "GET" && path.match(pattern);
    if (m) return handler(m.slice(1), query);
  }
  return { status: 404, body: { error: "not found" } };
}

module.exports = { handle, VERSION };
