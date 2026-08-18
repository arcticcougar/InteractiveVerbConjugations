"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const text = require("../shared-normalization");

test("search normalization ignores accents but preserves ñ", () => {
  assert.equal(text.normalizeSearchText("ÁRBOL"), "arbol");
  assert.equal(text.normalizeSearchText("Soñar"), "soñar");
  assert.notEqual(text.normalizeSearchText("sonar"), text.normalizeSearchText("soñar"));
});

test("answer tokens preserve Spanish semantic letters", () => {
  assert.equal(text.normalizeAnswerToken(" ¡SOÑÉ! "), "soñe");
  assert.notEqual(text.normalizeAnswerToken("ano"), text.normalizeAnswerToken("año"));
});

test("player slugs preserve the legacy account lookup contract", () => {
  assert.equal(text.playerSlug("Peña Family"), "pena-family");
  assert.equal(text.playerSlug("Pena Family"), text.playerSlug("Peña Family"));
});
