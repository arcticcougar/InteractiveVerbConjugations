"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "interactive_verbs_app.js"), "utf8");
const accounts = fs.readFileSync(path.join(root, "api", "learner-accounts.js"), "utf8");

test("the learner UI offers owner-key passcode recovery", () => {
  assert.match(app, /data-learner-recovery-toggle/);
  assert.match(app, /data-learner-recovery-key/);
  assert.match(app, /data-learner-new-passcode/);
  assert.match(app, /data-learner-confirm-passcode/);
  assert.match(app, /action:\s*"reset-passcode"/);
  assert.match(app, /Existing progress and leaderboard scores were preserved/);
});

test("the reset endpoint remains protected by a separate environment key", () => {
  assert.match(accounts, /process\.env\.LEARNER_ADMIN_KEY/);
  assert.match(accounts, /safeEqualText\(body\?\.adminKey, adminKey\)/);
  assert.match(accounts, /resetBlobLearnerDoc\(doc, credentials\)/);
  assert.match(accounts, /writeBlobLearnerDoc\(pathname, doc, etag, \{ unconditional: !created \}\)/);
});
