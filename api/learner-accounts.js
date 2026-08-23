"use strict";

const { createHash, randomBytes, timingSafeEqual, pbkdf2Sync } = require("crypto");
const IVC_TEXT = require("../shared-normalization");
const { unauthorized, tooManyRequests } = require("./http-utils");
const { assertLoginAllowed, recordLoginFailure, clearLoginFailures } = require("./auth-rate-limit");
const { issueSessionToken, verifySessionToken } = require("./auth-tokens");

const LEARNER_ACCOUNT_VERSION = "learner-account-v2";
const PASSCODE_ALGO = "pbkdf2-sha256";
const LEGACY_PASSCODE_ALGO = "sha256";
const PBKDF2_ITERATIONS = 210000;
const PASSCODE_KEY_BYTES = 32;
const MAX_PASSCODE_LENGTH = 64;
const MIN_EXISTING_PASSCODE_LENGTH = 4;
const MIN_NEW_PASSCODE_LENGTH = 8;

let POOL = null;
function cleanText(input) {
  return IVC_TEXT.cleanText(input);
}

function sanitizePlayerName(name) {
  return cleanText(name)
    .replace(/[^\p{L}\p{N} ._'-]/gu, "")
    .replace(/\s+/g, " ")
    .slice(0, 24)
    .trim();
}

function playerSlug(playerName) {
  return IVC_TEXT.playerSlug(playerName);
}

function sanitizePasscode(value) {
  return String(value || "")
    .trim()
    .slice(0, MAX_PASSCODE_LENGTH);
}

function hashPasscode(passcode, salt, algo = PASSCODE_ALGO) {
  if (algo === LEGACY_PASSCODE_ALGO) {
    return createHash("sha256").update(`${salt}\0${passcode}`).digest("hex");
  }
  return pbkdf2Sync(passcode, salt, PBKDF2_ITERATIONS, PASSCODE_KEY_BYTES, "sha256").toString("hex");
}

function makePasscodeRecord(passcode) {
  const salt = randomBytes(16).toString("hex");
  return {
    salt,
    hash: hashPasscode(passcode, salt, PASSCODE_ALGO),
    algo: PASSCODE_ALGO
  };
}

function safeEqualHex(a, b) {
  const actual = Buffer.from(String(a || ""), "hex");
  const expected = Buffer.from(String(b || ""), "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function verifyPasscodeRecord(passcode, salt, expectedHash, algo = LEGACY_PASSCODE_ALGO) {
  const actual = hashPasscode(passcode, salt, algo || LEGACY_PASSCODE_ALGO);
  return {
    ok: safeEqualHex(actual, expectedHash),
    needsUpgrade: (algo || LEGACY_PASSCODE_ALGO) !== PASSCODE_ALGO
  };
}

function getConnectionString() {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || "";
}

function hasBlobStore() {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

function getPool() {
  const connectionString = getConnectionString();
  if (!connectionString) return null;
  if (!POOL) {
    const { Pool } = require("pg");
    const useSsl = !/localhost|127\.0\.0\.1/.test(connectionString);
    POOL = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false
    });
  }
  return POOL;
}

async function ensureLearnerSchema() {
  // Kept as a compatibility hook for callers. Schema changes now run through `npm run migrate`.
}

function validateCredentials(body) {
  const playerName = sanitizePlayerName(body?.playerName);
  const slug = playerSlug(playerName);
  const passcode = sanitizePasscode(body?.passcode);
  const sessionToken = cleanText(body?.sessionToken || "");
  if (!playerName || !slug) return { error: "Choose a learner or enter a name." };
  if (!sessionToken && passcode.length < MIN_EXISTING_PASSCODE_LENGTH) {
    return {
      error: `Enter a passcode of at least ${MIN_EXISTING_PASSCODE_LENGTH} characters.`
    };
  }
  return { playerName, slug, passcode, sessionToken };
}

async function authenticatePostgresLearner(pool, credentials, options = {}) {
  await ensureLearnerSchema(pool);
  const found = await pool.query("SELECT * FROM flashcard_accounts WHERE player_slug = $1 LIMIT 1", [credentials.slug]);
  if (found.rows[0]) {
    const account = found.rows[0];
    if (credentials.sessionToken) {
      verifySessionToken(credentials.sessionToken, { account });
      return {
        ok: true,
        storage: "postgres",
        account,
        created: false,
        upgraded: false,
        authenticatedWithSession: true
      };
    }
    assertLoginAllowed(options.request, credentials.slug);
    const lockedUntil = Date.parse(account.locked_until || "") || 0;
    if (lockedUntil > Date.now()) {
      const waitSeconds = Math.max(1, Math.ceil((lockedUntil - Date.now()) / 1000));
      throw tooManyRequests(`Too many failed attempts. Try again in ${waitSeconds} seconds.`);
    }
    const verified = verifyPasscodeRecord(
      credentials.passcode,
      account.passcode_salt,
      account.passcode_hash,
      account.passcode_algo || LEGACY_PASSCODE_ALGO
    );
    if (!verified.ok) {
      recordLoginFailure(options.request, credentials.slug);
      const failures = Math.max(0, Number(account.failed_attempts) || 0) + 1;
      const lockSeconds = failures >= 5 ? Math.min(900, 2 ** Math.min(9, failures - 4)) : 0;
      await pool.query(
        "UPDATE flashcard_accounts SET failed_attempts = $1, locked_until = $2, updated_at = NOW() WHERE id = $3",
        [failures, lockSeconds ? new Date(Date.now() + lockSeconds * 1000) : null, account.id]
      );
      return {
        ok: false,
        status: 401,
        payload: {
          ok: false,
          message: "That passcode does not match this learner."
        }
      };
    }
    clearLoginFailures(options.request, credentials.slug);
    const updates = [];
    const values = [];
    if (Number(account.failed_attempts) || 0 || account.locked_until) {
      updates.push("failed_attempts = 0", "locked_until = NULL");
      account.failed_attempts = 0;
      account.locked_until = null;
    }
    if (account.player_name !== credentials.playerName) {
      values.push(credentials.playerName);
      updates.push(`player_name = $${values.length}`);
      account.player_name = credentials.playerName;
    }
    if (verified.needsUpgrade) {
      const pass = makePasscodeRecord(credentials.passcode);
      values.push(pass.salt);
      updates.push(`passcode_salt = $${values.length}`);
      values.push(pass.hash);
      updates.push(`passcode_hash = $${values.length}`);
      values.push(pass.algo);
      updates.push(`passcode_algo = $${values.length}`);
      account.passcode_salt = pass.salt;
      account.passcode_hash = pass.hash;
      account.passcode_algo = pass.algo;
    }
    if (updates.length) {
      values.push(account.id);
      await pool.query(
        `UPDATE flashcard_accounts SET ${updates.join(", ")}, updated_at = NOW() WHERE id = $${values.length}`,
        values
      );
    }
    return {
      ok: true,
      storage: "postgres",
      account,
      created: false,
      upgraded: verified.needsUpgrade
    };
  }

  if (options.create === false) {
    return {
      ok: false,
      status: 404,
      payload: { ok: false, message: "Learner account was not found." }
    };
  }
  if (credentials.sessionToken) throw unauthorized("Your session has expired. Sign in again.");
  if (credentials.passcode.length < MIN_NEW_PASSCODE_LENGTH) {
    return {
      ok: false,
      status: 400,
      payload: {
        ok: false,
        message: `New learner passcodes must be at least ${MIN_NEW_PASSCODE_LENGTH} characters.`
      }
    };
  }

  const pass = makePasscodeRecord(credentials.passcode);
  const inserted = await pool.query(
    `
    INSERT INTO flashcard_accounts (player_slug, player_name, passcode_salt, passcode_hash, passcode_algo)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (player_slug) DO NOTHING
    RETURNING *
  `,
    [credentials.slug, credentials.playerName, pass.salt, pass.hash, pass.algo]
  );
  if (!inserted.rows[0]) {
    return await authenticatePostgresLearner(pool, credentials, {
      ...options,
      create: false
    });
  }
  return {
    ok: true,
    storage: "postgres",
    account: inserted.rows[0],
    created: true,
    upgraded: false
  };
}

function getBlobPath(slug) {
  const hash = createHash("sha256").update(slug).digest("hex").slice(0, 48);
  return `flashcard-progress/${hash}.json`;
}

async function streamToText(stream) {
  if (!stream) return "";
  return await new Response(stream).text();
}

function getBlobResultEtag(result) {
  return cleanText(result?.blob?.etag || result?.etag || result?.headers?.get?.("etag") || "");
}

function getBlobWriteConcurrencyOptions(etag = "", options = {}) {
  if (options.unconditional === true) return { allowOverwrite: true };
  const cleanedEtag = cleanText(etag);
  return cleanedEtag ? { allowOverwrite: true, ifMatch: cleanedEtag } : { allowOverwrite: false };
}

function createBlobLearnerDoc(playerName, slug, passcode) {
  const pass = makePasscodeRecord(passcode);
  return {
    version: LEARNER_ACCOUNT_VERSION,
    playerName,
    playerSlug: slug,
    passcodeSalt: pass.salt,
    passcodeHash: pass.hash,
    passcodeAlgo: pass.algo,
    cards: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function normalizeBlobLearnerDoc(value, playerName, slug, passcode) {
  if (!value || typeof value !== "object") return createBlobLearnerDoc(playerName, slug, passcode);
  return {
    ...value,
    version: LEARNER_ACCOUNT_VERSION,
    playerName: sanitizePlayerName(value.playerName || playerName) || playerName,
    playerSlug: playerSlug(value.playerName || playerName) || slug,
    passcodeSalt: cleanText(value.passcodeSalt || ""),
    passcodeHash: cleanText(value.passcodeHash || ""),
    passcodeAlgo: cleanText(value.passcodeAlgo || "") || LEGACY_PASSCODE_ALGO,
    cards: value.cards && typeof value.cards === "object" ? value.cards : {},
    createdAt: cleanText(value.createdAt || "") || new Date().toISOString(),
    updatedAt: cleanText(value.updatedAt || "") || new Date().toISOString()
  };
}

async function readBlobLearnerDoc(playerName, slug, passcode) {
  const { get } = require("@vercel/blob");
  const pathname = getBlobPath(slug);
  try {
    const result = await get(pathname, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) {
      return {
        pathname,
        doc: createBlobLearnerDoc(playerName, slug, passcode),
        created: true,
        etag: ""
      };
    }
    const text = await streamToText(result.stream);
    const parsed = text ? JSON.parse(text) : null;
    return {
      pathname,
      doc: normalizeBlobLearnerDoc(parsed, playerName, slug, passcode),
      created: false,
      etag: getBlobResultEtag(result)
    };
  } catch (err) {
    if (/not.?found/i.test(err?.name || "") || /not.?found/i.test(err?.message || "")) {
      return {
        pathname,
        doc: createBlobLearnerDoc(playerName, slug, passcode),
        created: true,
        etag: ""
      };
    }
    throw err;
  }
}

async function writeBlobLearnerDoc(pathname, doc, etag = "", options = {}) {
  const { put } = require("@vercel/blob");
  doc.version = LEARNER_ACCOUNT_VERSION;
  doc.updatedAt = new Date().toISOString();
  return await put(pathname, JSON.stringify(doc), {
    access: "private",
    addRandomSuffix: false,
    ...getBlobWriteConcurrencyOptions(etag, options),
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
}

async function authenticateBlobLearner(credentials, options = {}) {
  const { pathname, doc, created, etag } = await readBlobLearnerDoc(
    credentials.playerName,
    credentials.slug,
    credentials.passcode
  );
  if (created && options.create === false) {
    return {
      ok: false,
      status: 404,
      payload: { ok: false, message: "Learner account was not found." }
    };
  }
  if (created && credentials.sessionToken) throw unauthorized("Your session has expired. Sign in again.");
  if (created && credentials.passcode.length < MIN_NEW_PASSCODE_LENGTH) {
    return {
      ok: false,
      status: 400,
      payload: {
        ok: false,
        message: `New learner passcodes must be at least ${MIN_NEW_PASSCODE_LENGTH} characters.`
      }
    };
  }
  let upgraded = false;
  if (!created) {
    if (credentials.sessionToken) {
      verifySessionToken(credentials.sessionToken, {
        account: { player_slug: doc.playerSlug },
        blob: { doc }
      });
      return {
        ok: true,
        storage: "blob",
        account: {
          player_name: doc.playerName,
          player_slug: doc.playerSlug,
          id: null
        },
        blob: { pathname, doc, etag },
        created: false,
        upgraded: false,
        authenticatedWithSession: true
      };
    }
    assertLoginAllowed(options.request, credentials.slug);
    const lockedUntil = Date.parse(doc.lockedUntil || "") || 0;
    if (lockedUntil > Date.now()) {
      const waitSeconds = Math.max(1, Math.ceil((lockedUntil - Date.now()) / 1000));
      throw tooManyRequests(`Too many failed attempts. Try again in ${waitSeconds} seconds.`);
    }
    const verified = verifyPasscodeRecord(
      credentials.passcode,
      doc.passcodeSalt,
      doc.passcodeHash,
      doc.passcodeAlgo || LEGACY_PASSCODE_ALGO
    );
    if (!verified.ok) {
      recordLoginFailure(options.request, credentials.slug);
      doc.failedAttempts = Math.max(0, Number(doc.failedAttempts) || 0) + 1;
      const lockSeconds = doc.failedAttempts >= 5 ? Math.min(900, 2 ** Math.min(9, doc.failedAttempts - 4)) : 0;
      doc.lockedUntil = lockSeconds ? new Date(Date.now() + lockSeconds * 1000).toISOString() : "";
      await writeBlobLearnerDoc(pathname, doc, etag, { unconditional: true });
      return {
        ok: false,
        status: 401,
        payload: {
          ok: false,
          message: "That passcode does not match this learner."
        }
      };
    }
    clearLoginFailures(options.request, credentials.slug);
    doc.failedAttempts = 0;
    doc.lockedUntil = "";
    if (verified.needsUpgrade) {
      const pass = makePasscodeRecord(credentials.passcode);
      doc.passcodeSalt = pass.salt;
      doc.passcodeHash = pass.hash;
      doc.passcodeAlgo = pass.algo;
      upgraded = true;
    }
  }
  doc.playerName = credentials.playerName;
  doc.playerSlug = credentials.slug;
  await writeBlobLearnerDoc(pathname, doc, etag, { unconditional: !created });
  return {
    ok: true,
    storage: "blob",
    account: {
      player_name: doc.playerName,
      player_slug: doc.playerSlug,
      id: null
    },
    blob: { pathname, doc, etag },
    created,
    upgraded
  };
}

async function authenticateLearner(body, options = {}) {
  const credentials = validateCredentials(body);
  if (credentials.error) {
    return {
      ok: false,
      status: 400,
      payload: { ok: false, message: credentials.error }
    };
  }
  const pool = getPool();
  if (pool) return await authenticatePostgresLearner(pool, credentials, options);
  if (hasBlobStore()) return await authenticateBlobLearner(credentials, options);
  return {
    ok: false,
    status: 200,
    payload: {
      ok: true,
      configured: false,
      message: "Learner accounts need Vercel Blob or Postgres storage configured."
    }
  };
}

function accountPayload(auth) {
  return {
    playerName: auth.account?.player_name || "",
    playerSlug: auth.account?.player_slug || "",
    created: !!auth.created,
    upgraded: !!auth.upgraded,
    sessionToken: issueSessionToken(auth)
  };
}

function safeEqualText(a, b) {
  const actual = createHash("sha256")
    .update(String(a || ""))
    .digest();
  const expected = createHash("sha256")
    .update(String(b || ""))
    .digest();
  return timingSafeEqual(actual, expected);
}

function getAdminKey() {
  return String(process.env.LEARNER_ADMIN_KEY || process.env.ADMIN_KEY || "").trim();
}

async function resetPostgresPasscode(pool, credentials) {
  await ensureLearnerSchema(pool);
  const pass = makePasscodeRecord(credentials.passcode);
  const result = await pool.query(
    `
    INSERT INTO flashcard_accounts (player_slug, player_name, passcode_salt, passcode_hash, passcode_algo)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (player_slug) DO UPDATE SET
      player_name = EXCLUDED.player_name,
      passcode_salt = EXCLUDED.passcode_salt,
      passcode_hash = EXCLUDED.passcode_hash,
      passcode_algo = EXCLUDED.passcode_algo,
      updated_at = NOW()
    RETURNING *
  `,
    [credentials.slug, credentials.playerName, pass.salt, pass.hash, pass.algo]
  );
  return result.rows[0] || null;
}

async function resetBlobPasscode(credentials) {
  const { pathname, doc, etag } = await readBlobLearnerDoc(
    credentials.playerName,
    credentials.slug,
    credentials.passcode
  );
  resetBlobLearnerDoc(doc, credentials);
  // Recovery reads directly from origin immediately beforehand. An unconditional
  // overwrite avoids a stale conditional ETag blocking the owner-only reset.
  await writeBlobLearnerDoc(pathname, doc, etag, { unconditional: true });
  return doc;
}

function resetBlobLearnerDoc(doc, credentials) {
  const pass = makePasscodeRecord(credentials.passcode);
  doc.playerName = credentials.playerName;
  doc.playerSlug = credentials.slug;
  doc.passcodeSalt = pass.salt;
  doc.passcodeHash = pass.hash;
  doc.passcodeAlgo = pass.algo;
  doc.failedAttempts = 0;
  doc.lockedUntil = "";
  return doc;
}

async function resetLearnerPasscode(body, options = {}) {
  const adminKey = getAdminKey();
  if (!adminKey) {
    return {
      ok: false,
      status: 200,
      payload: {
        ok: true,
        configured: false,
        message: "Passcode reset needs LEARNER_ADMIN_KEY configured."
      }
    };
  }
  const resetRateKey = `admin-reset:${playerSlug(body?.playerName || "unknown")}`;
  assertLoginAllowed(options.request, resetRateKey);
  if (!safeEqualText(body?.adminKey, adminKey)) {
    recordLoginFailure(options.request, resetRateKey);
    return {
      ok: false,
      status: 401,
      payload: { ok: false, message: "Admin key is not valid." }
    };
  }
  clearLoginFailures(options.request, resetRateKey);
  const credentials = validateCredentials({
    playerName: body?.playerName,
    passcode: body?.newPasscode || body?.passcode
  });
  if (credentials.error) {
    return {
      ok: false,
      status: 400,
      payload: { ok: false, message: credentials.error }
    };
  }
  if (credentials.passcode.length < MIN_NEW_PASSCODE_LENGTH) {
    return {
      ok: false,
      status: 400,
      payload: {
        ok: false,
        message: `New passcodes must be at least ${MIN_NEW_PASSCODE_LENGTH} characters.`
      }
    };
  }
  const targets = [];
  const pool = getPool();
  if (pool) {
    await resetPostgresPasscode(pool, credentials);
    targets.push("postgres");
  }
  if (hasBlobStore()) {
    await resetBlobPasscode(credentials);
    targets.push("blob");
  }
  clearLoginFailures(options.request, credentials.slug);
  if (!targets.length) {
    return {
      ok: false,
      status: 200,
      payload: {
        ok: true,
        configured: false,
        message: "Learner accounts need Vercel Blob or Postgres storage configured."
      }
    };
  }
  return {
    ok: true,
    status: 200,
    payload: {
      ok: true,
      configured: true,
      storage: targets.join("+"),
      account: {
        playerName: credentials.playerName,
        playerSlug: credentials.slug
      }
    }
  };
}

module.exports = {
  PASSCODE_ALGO,
  cleanText,
  sanitizePlayerName,
  sanitizePasscode,
  playerSlug,
  hasBlobStore,
  getPool,
  ensureLearnerSchema,
  validateCredentials,
  authenticateLearner,
  accountPayload,
  getBlobResultEtag,
  getBlobWriteConcurrencyOptions,
  readBlobLearnerDoc,
  writeBlobLearnerDoc,
  resetBlobLearnerDoc,
  resetLearnerPasscode
};
