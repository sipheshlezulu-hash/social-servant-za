CREATE TABLE IF NOT EXISTS ss_revenue_scan (
 day TEXT PRIMARY KEY,
 status TEXT NOT NULL CHECK(status IN ('running','ok','partial','error')),
 started_at INTEGER NOT NULL,
 finished_at INTEGER,
 scanned INTEGER NOT NULL DEFAULT 0,
 pages INTEGER NOT NULL DEFAULT 0,
 results TEXT NOT NULL DEFAULT '[]'
);