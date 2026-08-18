"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const scheduler = require("../flashcard-scheduler");

const NOW = 1_800_000_000_000;

test("again schedules a short retry and records a lapse", () => {
  const result = scheduler.calculateSchedule({ reps: 2, lapses: 0, ease: 2.5, intervalDays: 4 }, "again", NOW);
  assert.equal(result.reps, 3);
  assert.equal(result.lapses, 1);
  assert.equal(result.intervalDays, 0);
  assert.equal(result.dueAt, NOW + scheduler.AGAIN_DELAY_MS);
});

test("easy grows the interval and caps ease", () => {
  const result = scheduler.calculateSchedule({ reps: 4, lapses: 0, ease: 3.15, intervalDays: 10 }, "easy", NOW);
  assert.equal(result.ease, 3.2);
  assert.equal(result.intervalDays, 42);
  assert.equal(result.dueAt, NOW + 42 * scheduler.DAY_MS);
});
