-- Staging only until retention, tax and admin policies approved.
CREATE TABLE IF NOT EXISTS quote_drafts (
 reference TEXT PRIMARY KEY NOT NULL CHECK(length(reference) BETWEEN 15 AND 71),
 created_at TEXT NOT NULL,
 catalogue_version TEXT NOT NULL,
 currency TEXT NOT NULL CHECK(currency='ZAR'),
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
 once_cents INTEGER NOT NULL CHECK(once_cents>=0),
 monthly_cents INTEGER NOT NULL CHECK(monthly_cents>=0),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','in_review','approved_internal','rejected')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 actor TEXT NOT NULL CHECK(length(actor) BETWEEN 1 AND 128),
 updated_at TEXT NOT NULL,
 expires_at TEXT NOT NULL,
 CHECK(expires_at>created_at)
);
CREATE TABLE IF NOT EXISTS quote_events (
 reference TEXT NOT NULL REFERENCES quote_drafts(reference) ON DELETE CASCADE,
 version INTEGER NOT NULL,
 from_status TEXT,
 to_status TEXT NOT NULL,
 actor TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 PRIMARY KEY(reference,version)
);
CREATE INDEX IF NOT EXISTS quote_drafts_expiry ON quote_drafts(expires_at);
CREATE INDEX IF NOT EXISTS quote_drafts_status ON quote_drafts(status,updated_at);
CREATE TRIGGER IF NOT EXISTS quote_initial_state BEFORE INSERT ON quote_drafts
WHEN NEW.status!='draft' OR NEW.version!=0
BEGIN SELECT RAISE(ABORT,'Quote must start as draft'); END;
CREATE TRIGGER IF NOT EXISTS quote_snapshot_guard BEFORE UPDATE ON quote_drafts
WHEN NEW.reference IS NOT OLD.reference OR NEW.created_at IS NOT OLD.created_at OR NEW.catalogue_version IS NOT OLD.catalogue_version OR NEW.currency IS NOT OLD.currency OR NEW.snapshot_json IS NOT OLD.snapshot_json OR NEW.once_cents IS NOT OLD.once_cents OR NEW.monthly_cents IS NOT OLD.monthly_cents OR NEW.expires_at IS NOT OLD.expires_at
BEGIN SELECT RAISE(ABORT,'Quote snapshot is immutable'); END;
CREATE TRIGGER IF NOT EXISTS quote_transition_guard BEFORE UPDATE ON quote_drafts
WHEN NEW.version!=OLD.version+1 OR NEW.updated_at<OLD.updated_at OR NOT ((OLD.status='draft' AND NEW.status IN ('in_review','rejected')) OR (OLD.status='in_review' AND NEW.status IN ('approved_internal','rejected')))
BEGIN SELECT RAISE(ABORT,'Invalid quote transition'); END;
CREATE TRIGGER IF NOT EXISTS quote_created_event AFTER INSERT ON quote_drafts
BEGIN INSERT INTO quote_events(reference,version,from_status,to_status,actor,occurred_at) VALUES(NEW.reference,NEW.version,NULL,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS quote_updated_event AFTER UPDATE ON quote_drafts
BEGIN INSERT INTO quote_events(reference,version,from_status,to_status,actor,occurred_at) VALUES(NEW.reference,NEW.version,OLD.status,NEW.status,NEW.actor,NEW.updated_at); END;
