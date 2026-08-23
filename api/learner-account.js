"use strict";

const learnerAccounts = require("./learner-accounts");
const { json, methodNotAllowed, readJsonBody, sendError } = require("./http-utils");

module.exports = async function handler(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      return res.end();
    }
    if (req.method !== "POST") {
      return methodNotAllowed(res, ["POST"]);
    }
    const body = await readJsonBody(req);
    const action = learnerAccounts.cleanText(body.action || "auth").toLowerCase();
    if (action === "reset-passcode") {
      const result = await learnerAccounts.resetLearnerPasscode(body, { request: req });
      return json(res, result.status, result.payload);
    }
    const auth = await learnerAccounts.authenticateLearner(body, {
      create: true,
      request: req
    });
    if (!auth.ok) return json(res, auth.status, auth.payload);
    return json(res, 200, {
      ok: true,
      configured: true,
      storage: auth.storage,
      account: learnerAccounts.accountPayload(auth)
    });
  } catch (err) {
    return sendError(res, err, "Learner account could not be processed.");
  }
};
