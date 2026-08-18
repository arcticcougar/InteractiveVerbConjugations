const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "Interactive__Verbs.html"), "utf8");
const app = fs.readFileSync(path.join(root, "interactive_verbs_app.js"), "utf8");

test("right sidebar exposes the main learning paths", () => {
  for (const mode of ["weekly", "practice", "flashcards", "recall", "leaderboard", "browse"]) {
    assert.match(html, new RegExp(`data-sidebar-action=["']${mode}["']`));
  }
  assert.match(html, /<details class="appGuide" open>/);
  assert.match(html, /<summary id="appGuideTitle">Choose an activity<\/summary>/);
  assert.match(html, /How this screen works/);
  assert.doesNotMatch(html, /appShellHeader|data-app-nav/);
  assert.doesNotMatch(html, /linear-gradient/);
  assert.ok(
    html.indexOf('data-sidebar-action="browse"') < html.indexOf('data-sidebar-action="leaderboard"'),
    "Browse verbs should appear before Leaderboards"
  );
  for (const mode of ["practice", "recall", "flashcards", "leaderboard"]) {
    assert.match(app, new RegExp(`data-detail-action=["']${mode}["']`));
  }
});

test("the app opens the weekly course directly without onboarding", () => {
  assert.match(app, /function openWeeklyCourseIntro\(/);
  assert.match(app, /function bindSidebarNavigation\(/);
  assert.match(app, /renderFlashcardSetup\(\)/);
  assert.match(app, /renderInfinitiveGameSetup\(\)/);
  assert.match(app, /focusVerbBrowser\(\)/);
  assert.match(app, /function openInitialPracticeSetup\(\)\s*{[^}]*openWeeklyCourseIntro\(\)/s);
  assert.doesNotMatch(app, /ONBOARDING_STORAGE_KEY|renderWelcomeModal/);
});
