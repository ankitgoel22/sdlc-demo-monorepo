const { test } = require("node:test");
const assert = require("node:assert/strict");
const { haversineKm, roadDistanceKm, etaHours } = require("./index");

const MUMBAI = { lat: 19.076, lng: 72.8777 };
const DELHI = { lat: 28.6139, lng: 77.209 };

test("haversine Mumbai to Delhi is ~1150 km", () => {
  const d = haversineKm(MUMBAI, DELHI);
  assert.ok(d > 1100 && d < 1200, `got ${d}`);
});

test("distance to self is zero", () => {
  assert.equal(haversineKm(MUMBAI, MUMBAI), 0);
});

test("etaHours uses default truck speed", () => {
  assert.equal(etaHours(450), 10);
  assert.equal(etaHours(120, 60), 2);
});

test("road distance is ~25% longer than straight line (FT-541)", () => {
  const straight = haversineKm(MUMBAI, DELHI);
  assert.equal(roadDistanceKm(MUMBAI, DELHI), Math.round(straight * 1.25));
});
