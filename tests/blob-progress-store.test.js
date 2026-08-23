"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { reduceProgressEvents } = require("../api/blob-progress-store");

function shouldReplace(existing, incoming) {
  if (!existing) return true;
  return Number(incoming.lastReviewedAt) >= Number(existing.lastReviewedAt);
}

test("reset tombstones reject stale progress from another device", () => {
  const reduced = reduceProgressEvents(
    { card: { reps: 2, lastReviewedAt: 1000 } },
    [
      {
        action: "reset",
        createdAt: "1970-01-01T00:00:02.000Z",
        cardIds: ["card"]
      },
      {
        action: "sync",
        createdAt: "1970-01-01T00:00:03.000Z",
        cards: { card: { reps: 3, lastReviewedAt: 1500 } }
      }
    ],
    shouldReplace
  );
  assert.equal(reduced.cards.card, undefined);
  assert.deepEqual(reduced.deletedCardIds, ["card"]);
});

test("a review performed after reset revives the card", () => {
  const reduced = reduceProgressEvents(
    {},
    [
      {
        action: "reset",
        createdAt: "1970-01-01T00:00:02.000Z",
        cardIds: ["card"]
      },
      {
        action: "update",
        createdAt: "1970-01-01T00:00:03.000Z",
        cards: { card: { reps: 1, lastReviewedAt: 2500 } }
      }
    ],
    shouldReplace
  );
  assert.equal(reduced.cards.card.reps, 1);
  assert.deepEqual(reduced.deletedCardIds, []);
});
