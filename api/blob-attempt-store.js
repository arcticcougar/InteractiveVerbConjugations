"use strict";

const { createHash } = require("crypto");

function boardHash(leaderboardKey) {
  return createHash("sha256")
    .update(String(leaderboardKey || ""))
    .digest("hex")
    .slice(0, 48);
}

function attemptPrefix(kind, leaderboardKey) {
  return `attempts/${kind}/${boardHash(leaderboardKey)}/`;
}

async function streamToJson(stream) {
  if (!stream) return null;
  const text = await new Response(stream).text();
  return text ? JSON.parse(text) : null;
}

async function readAttempt(pathname) {
  const { get } = require("@vercel/blob");
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return await streamToJson(result.stream);
}

async function appendAttempt(kind, leaderboardKey, attempt) {
  const { put } = require("@vercel/blob");
  const pathname = `${attemptPrefix(kind, leaderboardKey)}${attempt.attemptId}.json`;
  try {
    await put(pathname, JSON.stringify(attempt), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/json",
      cacheControlMaxAge: 60
    });
    return attempt;
  } catch (err) {
    // Network retries are idempotent: return the immutable record if this attempt already exists.
    const existing = await readAttempt(pathname).catch(() => null);
    if (existing?.attemptId === attempt.attemptId) return existing;
    throw err;
  }
}

async function listAttemptDocs(prefix, limit) {
  const { list } = require("@vercel/blob");
  const docs = [];
  let cursor;
  do {
    const page = await list({
      prefix,
      cursor,
      limit: Math.min(1000, limit - docs.length)
    });
    const pageDocs = await Promise.all((page.blobs || []).map(blob => readAttempt(blob.pathname).catch(() => null)));
    pageDocs.filter(Boolean).forEach(doc => docs.push(doc));
    cursor = page.cursor;
  } while (cursor && docs.length < limit);
  return docs.slice(0, limit);
}

async function readBoardAttempts(kind, leaderboardKey, limit = 1000) {
  return await listAttemptDocs(attemptPrefix(kind, leaderboardKey), limit);
}

async function readAllAttempts(kind, limit = 5000) {
  return await listAttemptDocs(`attempts/${kind}/`, limit);
}

module.exports = {
  appendAttempt,
  readBoardAttempts,
  readAllAttempts
};
