"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readJsonBody } = require("../api/http-utils");

test("JSON request bodies are size-limited", async () => {
  await assert.rejects(
    readJsonBody({ headers: {}, body: '{"value":"too large"}' }, { maxBytes: 8 }),
    error => error.statusCode === 413
  );
});

test("malformed JSON is reported as a client error", async () => {
  await assert.rejects(readJsonBody({ headers: {}, body: "{" }), error => error.statusCode === 400);
});
