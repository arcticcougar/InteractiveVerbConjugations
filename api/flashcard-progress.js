"use strict";

const learnerAccounts = require("./learner-accounts");
const { json, methodNotAllowed, readJsonBody, sendError } = require("./http-utils");
const blobProgress = require("./blob-progress-store");

const MAX_CARD_ID_LENGTH = 180;
const MAX_CARDS_PER_SYNC = 12000;

function cleanText(input) {
  return String(input || "")
    .replace(/\u00ad/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeCardId(value) {
  return cleanText(value)
    .replace(/[^\w|:.-]/g, "")
    .slice(0, MAX_CARD_ID_LENGTH);
}

function clampNumber(value, min, max, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeProgressRecord(value) {
  const src = value && typeof value === "object" ? value : {};
  const lastRating = cleanText(src.lastRating || "").toLowerCase();
  return {
    reps: Math.round(clampNumber(src.reps, 0, 100000, 0)),
    lapses: Math.round(clampNumber(src.lapses, 0, 100000, 0)),
    ease: clampNumber(src.ease, 1.3, 5, 2.5),
    intervalDays: clampNumber(src.intervalDays, 0, 36500, 0),
    dueAt: Math.round(clampNumber(src.dueAt, 0, 9999999999999, 0)),
    lastReviewedAt: Math.round(clampNumber(src.lastReviewedAt, 0, 9999999999999, 0)),
    lastRating: ["again", "hard", "good", "easy"].includes(lastRating) ? lastRating : ""
  };
}

function sanitizeCardsMap(cards) {
  const out = {};
  const entries = Object.entries(cards && typeof cards === "object" ? cards : {}).slice(0, MAX_CARDS_PER_SYNC);
  entries.forEach(([rawCardId, rawProgress]) => {
    const cardId = sanitizeCardId(rawCardId);
    if (!cardId) return;
    const progress = sanitizeProgressRecord(rawProgress);
    if (!progress.reps && !progress.lastReviewedAt) return;
    out[cardId] = progress;
  });
  return out;
}

function shouldReplaceProgress(existing, incoming) {
  if (!existing) return true;
  const existingReviewed = Number(existing.lastReviewedAt) || 0;
  const incomingReviewed = Number(incoming.lastReviewedAt) || 0;
  if (incomingReviewed !== existingReviewed) return incomingReviewed > existingReviewed;
  return (Number(incoming.reps) || 0) >= (Number(existing.reps) || 0);
}

async function readBody(req) {
  return await readJsonBody(req, { maxBytes: 4 * 1024 * 1024 });
}

function mapPgProgress(row) {
  return sanitizeProgressRecord({
    reps: row.reps,
    lapses: row.lapses,
    ease: row.ease,
    intervalDays: row.interval_days,
    dueAt: row.due_at,
    lastReviewedAt: row.last_reviewed_at,
    lastRating: row.last_rating
  });
}

async function getPgCards(pool, accountId) {
  const rows = await pool.query(
    `
    SELECT card_id, reps, lapses, ease, interval_days, due_at, last_reviewed_at, last_rating
    FROM flashcard_progress
    WHERE account_id = $1
  `,
    [accountId]
  );
  const cards = {};
  rows.rows.forEach(row => {
    cards[row.card_id] = mapPgProgress(row);
  });
  return cards;
}

async function upsertPgCard(pool, accountId, cardId, progress) {
  await pool.query(
    `
    INSERT INTO flashcard_progress (
      account_id, card_id, reps, lapses, ease, interval_days, due_at, last_reviewed_at, last_rating, updated_at
    )
    SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW()
    WHERE NOT EXISTS (
      SELECT 1 FROM flashcard_progress_tombstones
      WHERE account_id = $1 AND card_id = $2 AND reset_at >= $8
    )
    ON CONFLICT (account_id, card_id) DO UPDATE SET
      reps = EXCLUDED.reps,
      lapses = EXCLUDED.lapses,
      ease = EXCLUDED.ease,
      interval_days = EXCLUDED.interval_days,
      due_at = EXCLUDED.due_at,
      last_reviewed_at = EXCLUDED.last_reviewed_at,
      last_rating = EXCLUDED.last_rating,
      updated_at = NOW()
    WHERE flashcard_progress.last_reviewed_at <= EXCLUDED.last_reviewed_at
  `,
    [
      accountId,
      cardId,
      progress.reps,
      progress.lapses,
      progress.ease,
      progress.intervalDays,
      progress.dueAt,
      progress.lastReviewedAt,
      progress.lastRating
    ]
  );
  await pool.query(
    "DELETE FROM flashcard_progress_tombstones WHERE account_id = $1 AND card_id = $2 AND reset_at < $3",
    [accountId, cardId, progress.lastReviewedAt]
  );
}

async function handlePostgres(body, auth) {
  const pool = learnerAccounts.getPool();
  if (!pool) return null;
  const accountId = auth.account.id;
  const action = cleanText(body.action || "sync").toLowerCase();

  if (action === "reset") {
    const cardIds = (Array.isArray(body.cardIds) ? body.cardIds : [])
      .map(sanitizeCardId)
      .filter(Boolean)
      .slice(0, MAX_CARDS_PER_SYNC);
    if (cardIds.length) {
      const resetAt = Date.now();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(
          `INSERT INTO flashcard_progress_tombstones (account_id, card_id, reset_at)
           SELECT $1, ids.card_id, $3 FROM UNNEST($2::text[]) AS ids(card_id)
           ON CONFLICT (account_id, card_id) DO UPDATE SET reset_at = EXCLUDED.reset_at`,
          [accountId, cardIds, resetAt]
        );
        await client.query("DELETE FROM flashcard_progress WHERE account_id = $1 AND card_id = ANY($2::text[])", [
          accountId,
          cardIds
        ]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }
  } else if (action === "update") {
    const cardId = sanitizeCardId(body.cardId);
    if (!cardId)
      return {
        status: 400,
        payload: { ok: false, message: "Card id is required." }
      };
    await upsertPgCard(pool, accountId, cardId, sanitizeProgressRecord(body.progress));
  } else {
    const incoming = sanitizeCardsMap(body.cards);
    if (Object.keys(incoming).length) {
      const existing = await getPgCards(pool, accountId);
      for (const [cardId, progress] of Object.entries(incoming)) {
        if (shouldReplaceProgress(existing[cardId], progress)) {
          await upsertPgCard(pool, accountId, cardId, progress);
        }
      }
    }
  }

  const cards = await getPgCards(pool, accountId);
  const tombstones = await pool.query("SELECT card_id FROM flashcard_progress_tombstones WHERE account_id = $1", [
    accountId
  ]);
  return {
    status: 200,
    payload: {
      ok: true,
      configured: true,
      storage: "postgres",
      account: learnerAccounts.accountPayload(auth),
      cards,
      deletedCardIds: tombstones.rows.map(row => row.card_id)
    }
  };
}

async function handleBlob(body, auth) {
  const pathname = auth.blob?.pathname;
  const doc = auth.blob?.doc;
  if (!pathname || !doc)
    return {
      status: 400,
      payload: { ok: false, message: "Learner account could not be loaded." }
    };

  const action = cleanText(body.action || "sync").toLowerCase();
  if (action === "reset") {
    const cardIds = (Array.isArray(body.cardIds) ? body.cardIds : [])
      .map(sanitizeCardId)
      .filter(Boolean)
      .slice(0, MAX_CARDS_PER_SYNC);
    if (cardIds.length)
      await blobProgress.appendProgressEvent(doc.playerSlug, {
        action: "reset",
        cardIds
      });
  } else if (action === "update") {
    const cardId = sanitizeCardId(body.cardId);
    if (!cardId)
      return {
        status: 400,
        payload: { ok: false, message: "Card id is required." }
      };
    const progress = sanitizeProgressRecord(body.progress);
    await blobProgress.appendProgressEvent(doc.playerSlug, {
      action: "update",
      cards: { [cardId]: progress }
    });
  } else {
    const cards = sanitizeCardsMap(body.cards);
    if (Object.keys(cards).length)
      await blobProgress.appendProgressEvent(doc.playerSlug, {
        action: "sync",
        cards
      });
  }
  const events = await blobProgress.readProgressEvents(doc.playerSlug);
  const reduced = blobProgress.reduceProgressEvents(doc.cards, events, shouldReplaceProgress);
  return {
    status: 200,
    payload: {
      ok: true,
      configured: true,
      storage: "blob",
      account: learnerAccounts.accountPayload(auth),
      cards: reduced.cards,
      deletedCardIds: reduced.deletedCardIds
    }
  };
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      return res.end();
    }
    if (req.method !== "POST") {
      return methodNotAllowed(res, ["POST"]);
    }
    const body = await readBody(req);
    const auth = await learnerAccounts.authenticateLearner(body, {
      create: true,
      request: req
    });
    if (!auth.ok) return json(res, auth.status, auth.payload);

    if (auth.storage === "postgres") {
      const pgResult = await handlePostgres(body, auth);
      return json(res, pgResult.status, pgResult.payload);
    }

    if (auth.storage === "blob") {
      const result = await handleBlob(body, auth);
      return json(res, result.status, result.payload);
    }

    return json(res, 200, {
      ok: true,
      configured: false,
      message: "Online flashcard progress needs Vercel Blob or Postgres storage configured."
    });
  } catch (err) {
    return sendError(res, err, "Flashcard progress could not be saved.");
  }
};
