const { test } = require("node:test");
const assert = require("node:assert/strict");
const { handle } = require("./app");

const get = (url) => handle({ method: "GET", url });

test("health", async () => assert.equal((await get("/health/ready")).status, 200));

test("lists vehicles", async () => {
  const res = await get("/api/vehicles");
  assert.equal(res.body.vehicles.length, 3);
});

test("nearest available vehicle to Mumbai is the Pune truck", async () => {
  const res = await get("/api/vehicles/nearest?lat=19.076&lng=72.8777");
  assert.equal(res.status, 200);
  assert.equal(res.body.id, "TRK-01");
});

test("nearest requires lat and lng", async () => {
  assert.equal((await get("/api/vehicles/nearest")).status, 400);
});

test("unknown route returns 404", async () => {
  assert.equal((await get("/nope")).status, 404);
});

test("fleet utilisation (FT-530)", async () => {
  const res = await get("/api/vehicles/utilisation");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { total: 3, onTrip: 1, available: 2, utilisationPct: 33 });
});
