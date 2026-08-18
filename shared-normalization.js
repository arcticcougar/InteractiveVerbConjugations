"use strict";

(function exposeNormalization(root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.IVC_TEXT = api;
})(typeof window !== "undefined" ? window : globalThis, () => {
  const ENYE_PLACEHOLDER = "__ivc_enye__";

  function cleanText(value) {
    return String(value || "")
      .replace(/\u00ad/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripDiacriticsPreservingEnye(value) {
    return String(value || "")
      .normalize("NFC")
      .replace(/ñ/g, ENYE_PLACEHOLDER)
      .replace(/Ñ/g, ENYE_PLACEHOLDER.toUpperCase())
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll(ENYE_PLACEHOLDER, "ñ")
      .replaceAll(ENYE_PLACEHOLDER.toUpperCase(), "Ñ");
  }

  function normalizeSearchText(value) {
    return stripDiacriticsPreservingEnye(cleanText(value).toLocaleLowerCase("es-ES"));
  }

  function normalizeAnswerToken(value) {
    return normalizeSearchText(value).replace(/[^a-zñ0-9]/g, "");
  }

  function playerSlug(value) {
    // Account/profile slugs keep the legacy ñ -> n behavior so existing learners remain reachable.
    return normalizeSearchText(value)
      .replace(/ñ/g, "n")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64);
  }

  return {
    cleanText,
    stripDiacriticsPreservingEnye,
    normalizeSearchText,
    normalizeAnswerToken,
    playerSlug
  };
});
