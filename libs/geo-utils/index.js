// @ft/geo-utils — shared geo helpers used by several services in this monorepo.
const EARTH_RADIUS_KM = 6371;
const DEFAULT_TRUCK_SPEED_KMPH = 45; // blended average incl. halts

const toRad = (deg) => (deg * Math.PI) / 180;

// Great-circle ("as the crow flies") distance between two {lat, lng} points.
function haversineKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h)));
}

function etaHours(distanceKm, speedKmph = DEFAULT_TRUCK_SPEED_KMPH) {
  return Math.round((distanceKm / speedKmph) * 10) / 10;
}

module.exports = { haversineKm, etaHours };
