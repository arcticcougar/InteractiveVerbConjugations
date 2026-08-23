"use strict";

const { createHash } = require("crypto");
const { clientIp, tooManyRequests } = require("./http-utils");

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_ENTRIES = 5000;
const attempts = new Map();

function rateKey(req, playerSlug) {
  return createHash("sha256")
    .update(`${clientIp(req)}\0${playerSlug}`)
    .digest("hex");
}

function prune(now) {
  if (attempts.size < MAX_ENTRIES) return;
  for (const [key, value] of attempts) {
    if (value.windowStartedAt + WINDOW_MS < now) attempts.delete(key);
  }
  while (attempts.size >= MAX_ENTRIES) {
    const oldestKey = attempts.keys().next().value;
    if (!oldestKey) break;
    attempts.delete(oldestKey);
  }
}

function assertLoginAllowed(req, playerSlug) {
  if (!req) return;
  const now = Date.now();
  prune(now);
  const value = attempts.get(rateKey(req, playerSlug));
  if (value?.blockedUntil > now) {
    const waitSeconds = Math.max(1, Math.ceil((value.blockedUntil - now) / 1000));
    throw tooManyRequests(`Too many failed attempts. Try again in ${waitSeconds} seconds.`);
  }
}

function recordLoginFailure(req, playerSlug) {
  if (!req) return;
  const now = Date.now();
  const key = rateKey(req, playerSlug);
  const previous = attempts.get(key);
  const value =
    !previous || previous.windowStartedAt + WINDOW_MS < now
      ? { failures: 0, windowStartedAt: now, blockedUntil: 0 }
      : previous;
  value.failures += 1;
  if (value.failures >= MAX_FAILURES) {
    const exponent = Math.min(8, value.failures - MAX_FAILURES);
    value.blockedUntil = now + Math.min(WINDOW_MS, 2000 * 2 ** exponent);
  }
  attempts.set(key, value);
}

function clearLoginFailures(req, playerSlug) {
  if (!req) return;
  attempts.delete(rateKey(req, playerSlug));
}

module.exports = { assertLoginAllowed, recordLoginFailure, clearLoginFailures };
