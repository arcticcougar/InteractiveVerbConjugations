"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { getBlobResultEtag, getBlobWriteConcurrencyOptions, resetBlobLearnerDoc } = require("../api/learner-accounts");

test("reads the current Blob SDK etag shape for safe account overwrites", () => {
  assert.equal(
    getBlobResultEtag({
      blob: { etag: '"current-etag"' },
      headers: { get: () => '"header-etag"' }
    }),
    '"current-etag"'
  );
});

test("owner recovery explicitly overwrites the latest learner document", () => {
  assert.deepEqual(getBlobWriteConcurrencyOptions('"stale-etag"', { unconditional: true }), {
    allowOverwrite: true
  });
  assert.deepEqual(getBlobWriteConcurrencyOptions('"current-etag"'), {
    allowOverwrite: true,
    ifMatch: '"current-etag"'
  });
});

test("passcode recovery preserves learner progress and unrelated account data", () => {
  const cards = {
    "hablar::present::yo": {
      reps: 9,
      lapses: 1,
      lastReviewedAt: 123456
    }
  };
  const doc = {
    version: "learner-account-v2",
    playerName: "Scott",
    playerSlug: "scott",
    passcodeSalt: "old-salt",
    passcodeHash: "old-hash",
    passcodeAlgo: "sha256",
    failedAttempts: 5,
    lockedUntil: "2099-01-01T00:00:00.000Z",
    cards,
    createdAt: "2026-07-10T12:00:00.000Z",
    customField: "keep-me"
  };

  const result = resetBlobLearnerDoc(doc, {
    playerName: "Scott",
    slug: "scott",
    passcode: "a-new-secure-passcode"
  });

  assert.equal(result, doc);
  assert.deepEqual(result.cards, cards);
  assert.equal(result.createdAt, "2026-07-10T12:00:00.000Z");
  assert.equal(result.customField, "keep-me");
  assert.equal(result.playerSlug, "scott");
  assert.equal(result.passcodeAlgo, "pbkdf2-sha256");
  assert.notEqual(result.passcodeSalt, "old-salt");
  assert.notEqual(result.passcodeHash, "old-hash");
  assert.equal(result.failedAttempts, 0);
  assert.equal(result.lockedUntil, "");
});
