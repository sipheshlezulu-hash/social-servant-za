CREATE TABLE IF NOT EXISTS ss_signal_rounds (
  id TEXT PRIMARY KEY,
  player_hash TEXT NOT NULL,
  alias TEXT NOT NULL,
  week_start INTEGER NOT NULL,
  day_start INTEGER NOT NULL,
  started_at INTEGER NOT NULL,
  sequence TEXT NOT NULL,
  finished_at INTEGER,
  score INTEGER,
  credits INTEGER,
  CHECK(score IS NULL OR (score >= 0 AND score <= 2200)),
  CHECK(credits IS NULL OR credits >= 0)
);
CREATE INDEX IF NOT EXISTS ss_signal_day ON ss_signal_rounds(day_start);
CREATE INDEX IF NOT EXISTS ss_signal_player_day ON ss_signal_rounds(player_hash,day_start);
CREATE INDEX IF NOT EXISTS ss_signal_week_rank ON ss_signal_rounds(week_start,score DESC);
CREATE INDEX IF NOT EXISTS ss_signal_started ON ss_signal_rounds(started_at);
CREATE TABLE IF NOT EXISTS ss_signal_daily (day_start INTEGER PRIMARY KEY, starts INTEGER NOT NULL DEFAULT 0);
CREATE TRIGGER IF NOT EXISTS ss_signal_count_start AFTER INSERT ON ss_signal_rounds BEGIN
  INSERT INTO ss_signal_daily(day_start,starts) VALUES(NEW.day_start,1)
    ON CONFLICT(day_start) DO UPDATE SET starts=starts+1;
END;
