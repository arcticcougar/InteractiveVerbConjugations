"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const tokens = require("../api/auth-tokens");

const auth = {
  account: {
    player_slug: "soñador",
    passcode_salt: "00112233445566778899aabbccddeeff",
    passcode_hash: "a".repeat(64)
  }
};

test("session tokens are account-bound and expire", () => {
  const now = 1_800_000_000_000;
  const token = tokens.issueSessionToken(auth, now);
  assert.equal(tokens.verifySessionToken(token, auth, now + 1000).sub, "soñador");
  assert.throws(() => tokens.verifySessionToken(token, auth, now + tokens.SESSION_TTL_MS + 1));
});

test("attempt tokens provide server-derived identity and timing", () => {
  const now = 1_800_000_000_000;
  const issued = tokens.issueAttemptToken(auth, { kind: "practice", scope: "board-1" }, now);
  const verified = tokens.verifyAttemptToken(issued.token, auth, { kind: "practice", scope: "board-1" }, now + 4321);
  assert.equal(verified.attemptId, issued.attemptId);
  assert.equal(verified.durationMs, 4321);
  assert.throws(() => tokens.verifyAttemptToken(issued.token, auth, { kind: "practice", scope: "board-2" }, now + 1));
});
