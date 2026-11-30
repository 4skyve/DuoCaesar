import test from "node:test";
import assert from "node:assert/strict";
import { allocateFefo, getFefoBatches } from "./fefo";

const date = (value: string) => new Date(`${value}T00:00:00.000Z`);
const now = date("2028-01-01");

function batch(id: string, qty: number, expiredDate: string | null, createdAt = "2027-01-01") {
  return { id, qty, expiredDate: expiredDate ? date(expiredDate) : null, createdAt: date(createdAt) };
}

test("FEFO chooses nearest non-expired expiry", () => {
  const result = getFefoBatches([
    batch("later", 10, "2028-04-01"),
    batch("expired", 10, "2027-12-01"),
    batch("nearest", 10, "2028-02-01"),
  ], now);

  assert.deepEqual(result.map((item) => item.id), ["nearest", "later"]);
});

test("FEFO splits quantity across batches", () => {
  const result = allocateFefo([
    batch("first", 2, "2028-02-01"),
    batch("second", 5, "2028-03-01"),
  ], 5, now);

  assert.deepEqual(result, [
    { batchId: "first", qty: 2 },
    { batchId: "second", qty: 3 },
  ]);
});

test("expired batches never sell", () => {
  assert.throws(
    () => allocateFefo([batch("expired", 10, "2027-12-01")], 1, now),
    /OUT_OF_STOCK/
  );
});

test("manual selection can be validated independently from FEFO suggestion", () => {
  const result = allocateFefo([
    batch("manual", 4, "2028-08-01"),
  ], 3, now);

  assert.deepEqual(result, [{ batchId: "manual", qty: 3 }]);
});
