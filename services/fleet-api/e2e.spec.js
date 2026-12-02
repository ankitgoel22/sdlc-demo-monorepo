// E2E: runs over HTTP against a deployed instance. BASE_URL=http://host:port
const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = process.env.BASE_URL || "http://localhost:8080";

test("fleet-api serves version, list and nearest vehicle", async () => {
  const version = await (await fetch(`${BASE_URL}/api/version`)).json();
  assert.equal(version.service, "fleet-api");
  const list = await (await fetch(`${BASE_URL}/api/vehicles`)).json();
  assert.ok(list.vehicles.length > 0);
  const nearest = await fetch(`${BASE_URL}/api/vehicles/nearest?lat=19.07&lng=72.87`);
  assert.equal(nearest.status, 200);
});
