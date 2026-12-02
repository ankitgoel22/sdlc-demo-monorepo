// E2E: runs over HTTP against a deployed instance. BASE_URL=http://host:port
const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = process.env.BASE_URL || "http://localhost:8080";

test("shipment-api serves version, list and ETA", async () => {
  const version = await (await fetch(`${BASE_URL}/api/version`)).json();
  assert.equal(version.service, "shipment-api");
  const list = await (await fetch(`${BASE_URL}/api/shipments`)).json();
  const eta = await fetch(`${BASE_URL}/api/shipments/${list.shipments[0].id}/eta`);
  assert.equal(eta.status, 200);
});
