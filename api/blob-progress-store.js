"use strict";

const { createHash, randomUUID } = require("crypto");

const MAX_EVENTS_TO_SCAN = 5000;

function accountPrefix(playerSlug) {
  const hash = createHash("sha256")
    .update(String(playerSlug || ""))
    .digest("hex")
    .slice(0, 48);
  return `flashcard-events/${hash}/`;
}

async function streamToJson(stream) {
  if (!stream) return null;
  const text = await new Response(stream).text();
  return text ? JSON.parse(text) : null;
}

async function readEvent(pathname) {
  const { get } = require("@vercel/blob");
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return await streamToJson(result.stream);
}

async function appendProgressEvent(playerSlug, event) {
  const { put } = require("@vercel/blob");
  const stored = {
    version: 1,
    eventId: randomUUID(),
    createdAt: new Date().toISOString(),
    ...event
  };
  const pathname = `${accountPrefix(playerSlug)}${Date.now()}-${stored.eventId}.json`;
  await put(pathname, JSON.stringify(stored), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
  return stored;
}

async function readProgressEvents(playerSlug) {
  const { list } = require("@vercel/blob");
  const events = [];
  let cursor;
  do {
    const page = await list({
      prefix: accountPrefix(playerSlug),
      cursor,
      limit: Math.min(1000, MAX_EVENTS_TO_SCAN - events.length)
    });
    const pageEvents = await Promise.all((page.blobs || []).map(blob => readEvent(blob.pathname).catch(() => null)));
    pageEvents.filter(Boolean).forEach(event => events.push(event));
    cursor = page.cursor;
  } while (cursor && events.length < MAX_EVENTS_TO_SCAN);
  return events
    .sort(
      (a, b) =>
        String(a.createdAt || "").localeCompare(String(b.createdAt || "")) ||
        String(a.eventId || "").localeCompare(String(b.eventId || ""))
    )
    .slice(0, MAX_EVENTS_TO_SCAN);
}

function reduceProgressEvents(baseCards, events, shouldReplace) {
  const cards = { ...(baseCards || {}) };
  const deletedAt = new Map();
  for (const event of events || []) {
    if (event.action === "reset") {
      const resetAt = Date.parse(event.createdAt || "") || 0;
      (event.cardIds || []).forEach(cardId => {
        delete cards[cardId];
        deletedAt.set(cardId, resetAt);
      });
      continue;
    }
    for (const [cardId, progress] of Object.entries(event.cards || {})) {
      const tombstoneAt = deletedAt.get(cardId) || 0;
      const reviewedAt = Number(progress?.lastReviewedAt) || 0;
      if (tombstoneAt && reviewedAt <= tombstoneAt) continue;
      if (shouldReplace(cards[cardId], progress)) {
        cards[cardId] = progress;
        deletedAt.delete(cardId);
      }
    }
  }
  return { cards, deletedCardIds: [...deletedAt.keys()] };
}

function applyProgressEvents(baseCards, events, shouldReplace) {
  return reduceProgressEvents(baseCards, events, shouldReplace).cards;
}

module.exports = {
  appendProgressEvent,
  readProgressEvents,
  reduceProgressEvents,
  applyProgressEvents
};
