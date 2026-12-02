// shipment-api — tracks shipments and their ETA. Depends on @ft/geo-utils.
const { roadDistanceKm, etaHours } = require("@ft/geo-utils");

const VERSION = process.env.APP_VERSION || "dev";

const shipments = [
  { id: "SHP-1001", origin: "Mumbai", destination: "Delhi", status: "IN_TRANSIT",
    position: { lat: 23.2599, lng: 77.4126 }, destinationPos: { lat: 28.6139, lng: 77.209 } },
  { id: "SHP-1002", origin: "Pune", destination: "Bengaluru", status: "IN_TRANSIT",
    position: { lat: 17.6599, lng: 75.9064 }, destinationPos: { lat: 12.9716, lng: 77.5946 } },
  { id: "SHP-1003", origin: "Chennai", destination: "Hyderabad", status: "DELIVERED",
    position: { lat: 17.385, lng: 78.4867 }, destinationPos: { lat: 17.385, lng: 78.4867 } },
];

const routes = [
  [/^\/health\/ready$/, () => ({ status: 200, body: { status: "ok" } })],
  [/^\/api\/version$/, () => ({ status: 200, body: { service: "shipment-api", version: VERSION } })],
  [/^\/api\/shipments$/, () => ({ status: 200, body: { shipments: shipments.map(({ id, origin, destination, status }) => ({ id, origin, destination, status })) } })],
  [/^\/api\/shipments\/([^/]+)\/eta$/, ([id]) => {
    const s = shipments.find((x) => x.id === id);
    if (!s) return { status: 404, body: { error: `shipment ${id} not found` } };
    const remainingKm = roadDistanceKm(s.position, s.destinationPos);
    return { status: 200, body: { id, remainingKm, etaHours: etaHours(remainingKm) } };
  }],
];

async function handle(req) {
  const path = req.url.split("?")[0];
  for (const [pattern, handler] of routes) {
    const m = req.method === "GET" && path.match(pattern);
    if (m) return handler(m.slice(1));
  }
  return { status: 404, body: { error: "not found" } };
}

module.exports = { handle, VERSION };
