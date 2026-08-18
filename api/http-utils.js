"use strict";

const DEFAULT_MAX_BODY_BYTES = 1024 * 1024;

class HttpError extends Error {
  constructor(statusCode, message, options = {}) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.expose = options.expose !== false;
  }
}

function setApiHeaders(res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
}

function json(res, status, payload) {
  res.statusCode = status;
  setApiHeaders(res);
  res.end(JSON.stringify(payload));
}

function badRequest(message) {
  return new HttpError(400, message);
}

function unauthorized(message = "Authentication failed.") {
  return new HttpError(401, message);
}

function tooManyRequests(message = "Too many attempts. Please wait and try again.") {
  return new HttpError(429, message);
}

function payloadTooLarge() {
  return new HttpError(413, "Request body is too large.");
}

function methodNotAllowed(res, allowed) {
  res.setHeader("Allow", allowed.join(", "));
  return json(res, 405, { ok: false, message: "Method not allowed." });
}

async function readJsonBody(req, options = {}) {
  const maxBytes = Number(options.maxBytes) || DEFAULT_MAX_BODY_BYTES;
  const declaredLength = Number(req.headers?.["content-length"] || 0);
  if (declaredLength > maxBytes) throw payloadTooLarge();

  if (req.body && typeof req.body === "object") {
    const serialized = JSON.stringify(req.body);
    if (Buffer.byteLength(serialized) > maxBytes) throw payloadTooLarge();
    return req.body;
  }
  if (typeof req.body === "string" && req.body.trim()) {
    if (Buffer.byteLength(req.body) > maxBytes) throw payloadTooLarge();
    try {
      return JSON.parse(req.body);
    } catch {
      throw badRequest("Request body must be valid JSON.");
    }
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw payloadTooLarge();
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw badRequest("Request body must be valid JSON.");
  }
}

function sendError(res, err, fallbackMessage) {
  const status = Number(err?.statusCode) || 500;
  if (status >= 500) console.error(err);
  const message = err?.expose && status < 500 ? err.message : fallbackMessage;
  return json(res, status, { ok: false, message });
}

function clientIp(req) {
  const forwarded = String(req.headers?.["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  return forwarded || String(req.socket?.remoteAddress || "unknown");
}

module.exports = {
  DEFAULT_MAX_BODY_BYTES,
  HttpError,
  json,
  badRequest,
  unauthorized,
  tooManyRequests,
  methodNotAllowed,
  readJsonBody,
  sendError,
  clientIp
};
