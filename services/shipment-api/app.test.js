const { test } = require("node:test");
const assert = require("node:assert/strict");
const { handle } = require("./app");

const get = (url) => handle({ method: "GET", url });

test("health", async () => assert.equal((await get("/health/ready")).status, 200));

test("lists shipments", async () => {
  const res = await get("/api/shipments");
  assert.equal(res.body.shipments.length, 3);
});

test("ETA for in-transit shipment", async () => {
  const res = await get("/api/shipments/SHP-1001/eta");
  assert.equal(res.status, 200);
  assert.ok(res.body.remainingKm > 0 && res.body.etaHours > 0);
});

test("ETA is zero for delivered shipment", async () => {
  const res = await get("/api/shipments/SHP-1003/eta");
  assert.equal(res.body.etaHours, 0);
});

test("unknown shipment and route return 404", async () => {
  assert.equal((await get("/api/shipments/NOPE/eta")).status, 404);
  assert.equal((await get("/nope")).status, 404);
});
