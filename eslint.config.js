"use strict";

const nodeGlobals = {
  __dirname: "readonly",
  Buffer: "readonly",
  console: "readonly",
  globalThis: "readonly",
  module: "readonly",
  process: "readonly",
  require: "readonly",
  Response: "readonly",
  URL: "readonly"
};

const browserGlobals = {
  console: "readonly",
  Date: "readonly",
  Error: "readonly",
  fetch: "readonly",
  globalThis: "readonly",
  module: "readonly",
  window: "readonly"
};

module.exports = [
  {
    ignores: [
      "backup2/**",
      "node_modules/**",
      "verbs-data.js",
      "core_notes_*.js",
      "practice-challenges.js",
      "supplemental-verbs.js",
      "Interactive__Verbs_StyleEditor.html"
    ]
  },
  {
    files: ["api/**/*.js", "scripts/*.js", "tests/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: nodeGlobals
    },
    rules: {
      "no-constant-condition": "error",
      "no-dupe-keys": "error",
      "no-redeclare": "error",
      "no-unreachable": "error",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-undef": "error"
    }
  },
  {
    files: ["shared-normalization.js", "flashcard-scheduler.js", "interactive_verbs_api_client.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: browserGlobals
    },
    rules: {
      "no-dupe-keys": "error",
      "no-redeclare": "error",
      "no-unreachable": "error",
      "no-unused-vars": "warn",
      "no-undef": "error"
    }
  }
];
