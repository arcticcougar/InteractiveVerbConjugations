"use strict";

(function exposeScheduler(root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.IVC_FLASHCARDS = api;
})(typeof window !== "undefined" ? window : globalThis, () => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const AGAIN_DELAY_MS = 10 * 60 * 1000;

  function calculateSchedule(progress, rating, now = Date.now()) {
    const previous = progress || {
      reps: 0,
      lapses: 0,
      ease: 2.5,
      intervalDays: 0
    };
    let ease = Math.max(1.3, Number(previous.ease) || 2.5);
    let intervalDays = Math.max(0, Number(previous.intervalDays) || 0);
    let lapses = Math.max(0, Number(previous.lapses) || 0);
    let dueAt = now;
    if (rating === "again") {
      ease = Math.max(1.3, ease - 0.2);
      intervalDays = 0;
      lapses += 1;
      dueAt = now + AGAIN_DELAY_MS;
    } else if (rating === "hard") {
      ease = Math.max(1.3, ease - 0.15);
      intervalDays = intervalDays ? Math.max(1, Math.round(intervalDays * 1.2)) : 1;
      dueAt = now + intervalDays * DAY_MS;
    } else if (rating === "easy") {
      ease = Math.min(3.2, ease + 0.15);
      intervalDays = intervalDays ? Math.max(4, Math.round(intervalDays * ease * 1.3)) : 4;
      dueAt = now + intervalDays * DAY_MS;
    } else {
      intervalDays = intervalDays ? Math.max(2, Math.round(intervalDays * ease)) : 2;
      dueAt = now + intervalDays * DAY_MS;
    }
    return {
      reps: Math.max(0, Number(previous.reps) || 0) + 1,
      lapses,
      ease,
      intervalDays,
      dueAt,
      lastReviewedAt: now,
      lastRating: rating
    };
  }

  return { DAY_MS, AGAIN_DELAY_MS, calculateSchedule };
});
