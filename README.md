# Interactive Spanish Verb Conjugations

A browser-based Spanish conjugation reference and practice app built around the _501 Spanish Verbs_ dataset, with weekly challenge practice and online leaderboards.

## What This Project Is

This repo contains a single-page app that:

- Loads a canonical verb dataset (`501` core verbs).
- Displays simple tenses (1-7), compound tenses (8-14), imperative, and notes in a book-style layout.
- Supports scored practice from the current verb, custom verb sets, or the current Essential 55 weekly challenge.
- Lets you add custom verbs and grow your own practice list.
- Persists local app state in browser storage.
- Uses short-lived signed learner sessions and server-issued attempt tokens for online scoring.

The current production deployment is hosted from this repo via Vercel.

## Core Features

- Fast sidebar verb search and selection.
- Dynamic table column sizing across all tense blocks.
- Notes rendering with clearer structure for pattern notes, related words, synonyms, and antonyms.
- In-place editing of form cells:
- Single-click a form cell to edit.
- Double-click a form cell to open the tense help popover.
- Immediate feedback colors for entered answers:
- `#ff4500` while edited/incorrect.
- `#ff8c00` for accent/diacritic-near matches.
- Default/white for correct values.
- Custom verb creation from search when no exact match is found.
- Optional model-verb linkage for custom verbs.
- Model-based answer-key generation for custom verbs.
- Finalize flow for custom verbs (locks and queues for review, does not mutate canonical core data).
- Weekly Essential 55 challenge presets, with a setup picker for revisiting missed weeks.
- Combined online leaderboard with filters for player, verbs, tenses, and challenge week.

## Practice Input

The old global `Ctrl+Shift` learner shortcuts have been retired so practice runs are driven by visible buttons and setup controls.

- Double-space, Enter, or Tab moves through practice answer boxes.
- The scheduled Essential 55 week opens by default; use the challenge week picker in setup to practise an earlier week.
- Practice scoring normalizes an initial capital letter before checking an answer.
- Accent/diacritic differences are scored separately from fully wrong answers.
- `Ctrl/Cmd+Shift+A/E/I/O/U` inserts `á/é/í/ó/ú` while editing.
- `Ctrl/Cmd+Shift+N` inserts `ñ`.
- `Ctrl/Cmd+Shift+Numpad1..0` inserts `á, é, í, ó, ú, ñ, ü, ¿, ¡, Ñ`.

## Data and State Contracts

- Core dataset runtime source: `verbs-data.js` (`window.VERB_DATA`).
- Canonical JSON source: `verbs-data.json`.
- Local storage key: `ivc_state_v1`.
- Verb key schema:
- Core verbs: `core:{id}`
- Custom verbs: `custom:{id}`
- Cell key schema:
- Tense cells: `s:{tenseNum}:{sg|pl}:{rowIndex}`
- Imperative cells: `i:{yo|tu|usted|nosotros|vosotros|ustedes}`
- Check status classes map to:
- `correct`
- `accent_warning`
- `incorrect`
- `empty`

## Repository Layout

- `Interactive__Verbs.html`: Main app HTML + CSS shell.
- `interactive_verbs_app.js`: Main runtime logic (state, rendering, practice, shortcuts, custom verbs).
- `interactive_verbs_api_client.js`: Shared browser API transport and JSON error handling.
- `shared-normalization.js`: Shared Spanish-aware normalization that keeps `n` and `ñ` distinct.
- `flashcard-scheduler.js`: Pure spaced-repetition scheduling logic.
- `api/http-utils.js`: Shared API response, request-size, and safe-error helpers.
- `api/auth-tokens.js`: Signed learner sessions and server-issued attempt tokens.
- `api/blob-attempt-store.js`: Immutable Blob records for leaderboard attempts.
- `api/blob-progress-store.js`: Append-only Blob events for flashcard progress.
- `scripts/migrate-postgres.js`: Explicit Postgres schema migration entrypoint.
- `tests/`: Unit and integrity tests run with Node's built-in test runner.
- `verbs-data.js`: Browser-loaded data payload.
- `verbs-data.json`: Canonical data JSON.
- `build_501_data.py`: Parser/build script that regenerates `verbs-data.json` and `verbs-data.js`.
- `Interactive__Verbs_StyleEditor.html`: Style lab/editor variant for tuning design tokens.
- `ai_format_notes.py`: AI-assisted notes normalization script for structured/readable note output.
- `docs/back-burner-plan.md`: Parked future-plan thread.
- `vercel.json`: Root rewrite to `Interactive__Verbs.html`.

## Run Locally

Use Node.js 22 for local checks and Vercel functions. The linked Vercel project's Node.js setting must also be `22.x`.

### 1) Serve the folder

Use a static file server from repo root:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/Interactive__Verbs.html
```

### 2) Optional: rebuild data from source text

```powershell
python build_501_data.py
```

This updates:

- `verbs-data.json`
- `verbs-data.js`

## AI Notes Formatting Workflow (Optional)

`ai_format_notes.py` can process notes through `gpt-4o-mini` and write structured outputs.

```powershell
python ai_format_notes.py --input verbs-data.json
```

If no API key is provided via `--api-key` or `OPENAI_API_KEY`, the script prompts securely for one.

Default outputs include:

- `ai_notes_progress.jsonl`
- `ai_notes_structured.json`
- `ai_notes_display.json`
- `ai_notes_failures.json`
- `verbs-data.ai-notes.json`

## Deployment

Vercel is configured as a static deployment with `/` rewritten to `Interactive__Verbs.html`.

### Database migration

Postgres schema changes are intentionally not run inside API requests. Before deploying API changes, set `POSTGRES_URL` or `DATABASE_URL` and run:

```powershell
npm run migrate
```

Existing learner passcodes of four or more characters remain valid. New learners and passcode resets require at least eight characters.

Set `LEARNER_ADMIN_KEY` in each deployed environment where owner account recovery should be available. A learner can then choose **Forgot passcode?** in the app and enter that separate owner key plus a new passcode. Recovery updates only the learner account's passcode record; flashcard progress and leaderboard attempts are preserved. Keep the owner key outside Git and separate from learner passcodes.

Online score timing is measured from a signed server-issued attempt token. Hint and mistake counters remain visible but are not leaderboard tie-breakers because they cannot be independently verified by the server.

Typical release flow:

```powershell
git add .
git commit -m "Describe change"
git push origin main
npm run migrate
vercel --prod --yes
```

## Quality checks

Install dependencies and run the complete check suite:

```powershell
npm install
npm run check
```

Individual commands are available as `npm test`, `npm run lint`, and `npm run format:check`.

## Design Principle

The app is intentionally tuned so new behavior extends the existing visual system instead of introducing new UI themes/patterns. Practice/edit features should remain in-place and visually consistent with the reference experience.
