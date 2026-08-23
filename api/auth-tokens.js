"use strict";

const { createHmac, randomUUID, timingSafeEqual } = require("crypto");
const { unauthorized } = require("./http-utils");

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const ATTEMPT_TTL_MS = 4 * 60 * 60 * 1000;

function accountSecret(authOrAccount) {
  const account = authOrAccount?.account || authOrAccount || {};
  const blobDoc = authOrAccount?.blob?.doc || {};
  const hash = account.passcode_hash || blobDoc.passcodeHash || "";
  const salt = account.passcode_salt || blobDoc.passcodeSalt || "";
  if (!hash || !salt) throw new Error("Account signing material is unavailable.");
  return `${salt}:${hash}:ivc-auth-v1`;
}

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signature(encodedPayload, secret) {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

function sign(payload, secret) {
  const encoded = encode(payload);
  return `${encoded}.${signature(encoded, secret)}`;
}

function parseAndVerify(token, secret) {
  const [encoded, suppliedSignature, ...rest] = String(token || "").split(".");
  if (!encoded || !suppliedSignature || rest.length) throw unauthorized("Your session has expired. Sign in again.");
  const expected = Buffer.from(signature(encoded, secret));
  const supplied = Buffer.from(suppliedSignature);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    throw unauthorized("Your session has expired. Sign in again.");
  }
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    throw unauthorized("Your session has expired. Sign in again.");
  }
}

function accountSlug(authOrAccount) {
  return (
    authOrAccount?.account?.player_slug || authOrAccount?.player_slug || authOrAccount?.blob?.doc?.playerSlug || ""
  );
}

function issueSessionToken(auth, now = Date.now()) {
  return sign(
    {
      v: 1,
      type: "session",
      sub: accountSlug(auth),
      iat: now,
      exp: now + SESSION_TTL_MS,
      nonce: randomUUID()
    },
    accountSecret(auth)
  );
}

function verifySessionToken(token, authOrAccount, now = Date.now()) {
  const payload = parseAndVerify(token, accountSecret(authOrAccount));
  if (payload.type !== "session" || payload.sub !== accountSlug(authOrAccount) || Number(payload.exp) < now) {
    throw unauthorized("Your session has expired. Sign in again.");
  }
  return payload;
}

function issueAttemptToken(auth, { kind, scope }, now = Date.now()) {
  const attemptId = randomUUID();
  const token = sign(
    {
      v: 1,
      type: "attempt",
      sub: accountSlug(auth),
      kind,
      scope,
      attemptId,
      iat: now,
      exp: now + ATTEMPT_TTL_MS
    },
    accountSecret(auth)
  );
  return { token, attemptId, startedAt: new Date(now).toISOString() };
}

function verifyAttemptToken(token, auth, { kind, scope }, now = Date.now()) {
  const payload = parseAndVerify(token, accountSecret(auth));
  if (
    payload.type !== "attempt" ||
    payload.sub !== accountSlug(auth) ||
    payload.kind !== kind ||
    payload.scope !== scope ||
    Number(payload.exp) < now ||
    Number(payload.iat) > now + 30_000
  ) {
    throw unauthorized("This attempt is no longer valid. Start a new attempt.");
  }
  return {
    attemptId: String(payload.attemptId || ""),
    startedAt: new Date(Number(payload.iat)).toISOString(),
    submittedAt: new Date(now).toISOString(),
    durationMs: Math.max(0, Math.min(ATTEMPT_TTL_MS, now - Number(payload.iat)))
  };
}

module.exports = {
  SESSION_TTL_MS,
  ATTEMPT_TTL_MS,
  issueSessionToken,
  verifySessionToken,
  issueAttemptToken,
  verifyAttemptToken
};
