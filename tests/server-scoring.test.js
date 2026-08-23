"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../verbs-data.json");
const practice = require("../api/practice-scores")._test;
const infinitive = require("../api/infinitive-game-scores")._test;

test("practice scores are rebuilt from canonical server data", () => {
  const verb = data.find(row => row.infinitive === "hablar");
  const key = `core:${verb.id}`;
  const canonical = practice.buildCanonicalCellMap(verb);
  const inputs = {};
  Object.entries(canonical)
    .filter(([cellKey]) => cellKey.startsWith("s:1:"))
    .forEach(([cellKey, value]) => {
      inputs[`${key}::${cellKey}`] = value;
    });
  const scored = practice.summarizeAttempt({
    verbKeys: [key],
    selectedKeys: ["1"],
    inputs
  });
  assert.equal(scored.summary.total, 6);
  assert.equal(scored.summary.points, 6);
});

test("client hint counters do not affect infinitive leaderboard order", () => {
  const base = {
    score: 10,
    completed: true,
    durationMs: 5000,
    submittedAt: "2026-01-01T00:00:00.000Z",
    attemptId: "same"
  };
  assert.equal(
    infinitive.compareAttempts({ ...base, hintCount: 99, wrongCount: 99 }, { ...base, hintCount: 0, wrongCount: 0 }),
    0
  );
});
