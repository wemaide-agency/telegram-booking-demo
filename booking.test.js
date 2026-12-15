const test = require("node:test");
const assert = require("node:assert/strict");
const { createSchedule } = require("./booking.js");

function withVisit() {
  const s = createSchedule();
  s.decide(s.request("Alex", "10:00").id, "confirm");
  return s;
}

test("a hold blocks a second customer but does not send a reminder", () => {
  const s = createSchedule();
  const a = s.request("Alex", "10:00");
  assert.equal(s.visit("Alex"), null);
  assert.ok(s.request("Sam", "10:00").error);
  assert.ok(s.request("Alex", "11:00").error);
  s.decide(a.id, "decline");
  assert.ok(s.request("Sam", "10:00").id);
});

test("a stale approval cannot accept a later request", () => {
  const s = createSchedule();
  const old = s.request("Alex", "09:00");
  s.decide(old.id, "decline");
  const current = s.request("Alex", "11:00");
  assert.ok(s.decide(old.id, "confirm").error);
  assert.equal(s.visit("Alex"), null);
  s.decide(current.id, "confirm");
  assert.ok(s.decide(current.id, "confirm").error);
  assert.equal(s.visit("Alex").time, "11:00");
});

test("declining a move preserves the original visit and reminder", () => {
  const s = withVisit();
  const move = s.request("Alex", "13:30");
  assert.ok(s.request("Sam", "10:00").error);
  assert.ok(s.cancel("Alex").error);
  s.decide(move.id, "decline");
  assert.deepEqual(s.visit("Alex"), { time: "10:00", reminder: "09:00" });
  assert.ok(s.request("Sam", "13:30").id);
});

test("accepting a move releases the old slot and replaces the reminder", () => {
  const s = withVisit();
  s.decide(s.request("Alex", "13:30").id, "confirm");
  assert.deepEqual(s.visit("Alex"), { time: "13:30", reminder: "12:30" });
  assert.ok(s.request("Sam", "10:00").id);
  assert.ok(s.cancel("Alex").cancelled);
  assert.equal(s.visit("Alex"), null);
  assert.equal(s.agenda().find(row => row.time === "13:30").status, "free");
});

test("invalid inputs leave the schedule unchanged", () => {
  const s = createSchedule();
  const before = s.agenda();
  assert.ok(s.request("Alex", "10:05").error);
  assert.ok(s.request("Unknown", "10:00").error);
  assert.ok(s.decide(1, "maybe").error);
  assert.deepEqual(s.agenda(), before);
});

test("decisions for different customers can arrive out of order", () => {
  const s = createSchedule();
  const a = s.request("Alex", "09:00");
  const b = s.request("Sam", "10:00");
  s.decide(b.id, "confirm");
  s.decide(a.id, "decline");
  assert.equal(s.visit("Alex"), null);
  assert.equal(s.visit("Sam").time, "10:00");
});
