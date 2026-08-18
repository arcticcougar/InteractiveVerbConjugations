"use strict";

const { Pool } = require("pg");

function connectionString() {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || "";
}

async function main() {
  const url = connectionString();
  if (!url) throw new Error("Set POSTGRES_URL or DATABASE_URL before running migrations.");
  const useSsl = !/localhost|127\.0\.0\.1/.test(url);
  const pool = new Pool({
    connectionString: url,
    ssl: useSsl ? { rejectUnauthorized: false } : false
  });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS flashcard_accounts (
        id BIGSERIAL PRIMARY KEY,
        player_slug TEXT NOT NULL UNIQUE,
        player_name TEXT NOT NULL,
        passcode_salt TEXT NOT NULL,
        passcode_hash TEXT NOT NULL,
        passcode_algo TEXT NOT NULL DEFAULT 'sha256',
        failed_attempts INTEGER NOT NULL DEFAULT 0,
        locked_until TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE flashcard_accounts ADD COLUMN IF NOT EXISTS passcode_algo TEXT NOT NULL DEFAULT 'sha256';
      ALTER TABLE flashcard_accounts ADD COLUMN IF NOT EXISTS failed_attempts INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE flashcard_accounts ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

      CREATE TABLE IF NOT EXISTS flashcard_progress (
        account_id BIGINT NOT NULL REFERENCES flashcard_accounts(id) ON DELETE CASCADE,
        card_id TEXT NOT NULL,
        reps INTEGER NOT NULL DEFAULT 0,
        lapses INTEGER NOT NULL DEFAULT 0,
        ease REAL NOT NULL DEFAULT 2.5,
        interval_days REAL NOT NULL DEFAULT 0,
        due_at BIGINT NOT NULL DEFAULT 0,
        last_reviewed_at BIGINT NOT NULL DEFAULT 0,
        last_rating TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (account_id, card_id)
      );
      CREATE INDEX IF NOT EXISTS idx_flashcard_progress_account_reviewed
        ON flashcard_progress (account_id, last_reviewed_at DESC);
      CREATE TABLE IF NOT EXISTS flashcard_progress_tombstones (
        account_id BIGINT NOT NULL REFERENCES flashcard_accounts(id) ON DELETE CASCADE,
        card_id TEXT NOT NULL,
        reset_at BIGINT NOT NULL,
        PRIMARY KEY (account_id, card_id)
      );

      CREATE TABLE IF NOT EXISTS practice_scores (
        id BIGSERIAL PRIMARY KEY,
        attempt_id TEXT NOT NULL UNIQUE,
        leaderboard_key TEXT NOT NULL,
        player_name TEXT NOT NULL,
        verb_keys JSONB NOT NULL,
        verb_labels JSONB NOT NULL,
        selected_keys JSONB NOT NULL,
        score_points INTEGER NOT NULL,
        score_total INTEGER NOT NULL,
        score_percent INTEGER NOT NULL,
        score_weighted_points REAL,
        score_weighted_total REAL,
        score_weighted_percent INTEGER,
        correct INTEGER NOT NULL,
        accent_warning INTEGER NOT NULL,
        incorrect INTEGER NOT NULL,
        empty INTEGER NOT NULL,
        duration_ms INTEGER NOT NULL,
        started_at TIMESTAMPTZ,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        app_version TEXT NOT NULL
      );
      ALTER TABLE practice_scores ADD COLUMN IF NOT EXISTS score_weighted_points REAL;
      ALTER TABLE practice_scores ADD COLUMN IF NOT EXISTS score_weighted_total REAL;
      ALTER TABLE practice_scores ADD COLUMN IF NOT EXISTS score_weighted_percent INTEGER;
      CREATE INDEX IF NOT EXISTS idx_practice_scores_leaderboard
        ON practice_scores (leaderboard_key, score_points DESC, duration_ms ASC, submitted_at ASC);

      CREATE TABLE IF NOT EXISTS infinitive_game_scores (
        id BIGSERIAL PRIMARY KEY,
        attempt_id TEXT NOT NULL UNIQUE,
        leaderboard_key TEXT NOT NULL,
        player_name TEXT NOT NULL,
        list_id TEXT NOT NULL,
        set_number INTEGER NOT NULL,
        verb_keys JSONB NOT NULL,
        verb_labels JSONB NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        percent INTEGER NOT NULL,
        completed BOOLEAN NOT NULL,
        shape_revealed BOOLEAN NOT NULL DEFAULT FALSE,
        helped_verb_count INTEGER NOT NULL DEFAULT 0,
        shape_reveal_count INTEGER NOT NULL DEFAULT 0,
        first_letter_count INTEGER NOT NULL DEFAULT 0,
        clue_count INTEGER NOT NULL DEFAULT 0,
        hint_count INTEGER NOT NULL DEFAULT 0,
        wrong_count INTEGER NOT NULL,
        duration_ms INTEGER NOT NULL,
        started_at TIMESTAMPTZ,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        app_version TEXT NOT NULL
      );
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS shape_revealed BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS helped_verb_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS shape_reveal_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS first_letter_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS clue_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE infinitive_game_scores ADD COLUMN IF NOT EXISTS hint_count INTEGER NOT NULL DEFAULT 0;
      DROP INDEX IF EXISTS idx_infinitive_game_scores_board;
      CREATE INDEX idx_infinitive_game_scores_board
        ON infinitive_game_scores (leaderboard_key, score DESC, completed DESC, duration_ms ASC, submitted_at ASC);
    `);
    await client.query("COMMIT");
    console.log("Postgres schema is up to date.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => {
  console.error(err?.message || err);
  process.exitCode = 1;
});
