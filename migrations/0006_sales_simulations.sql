-- Synthetic pipeline only; no contact details or external action.
CREATE TABLE IF NOT EXISTS sales_prospect_simulations (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference GLOB 'DEMO-*'),
 score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json) AND length(snapshot_json)<=32768),
 status TEXT NOT NULL DEFAULT 'identified' CHECK(status IN ('identified','qualified','proposal_ready','won_simulated','lost')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 actor TEXT NOT NULL CHECK(actor GLOB 'DEMO-*'),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 expires_at TEXT NOT NULL CHECK(expires_at>created_at),
 CHECK(json_type(snapshot_json,'$.synthetic') IS 'true' AND json_type(snapshot_json,'$.outreachAllowed') IS 'false' AND json_type(snapshot_json,'$.requiresHumanApproval') IS 'true' AND json_extract(snapshot_json,'$.id') IS reference AND json_extract(snapshot_json,'$.score') IS score)
);
CREATE TABLE IF NOT EXISTS sales_prospect_events (
 reference TEXT NOT NULL REFERENCES sales_prospect_simulations(reference) ON DELETE CASCADE,
 version INTEGER NOT NULL,
 from_status TEXT,
 to_status TEXT NOT NULL,
 actor TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 PRIMARY KEY(reference,version)
);
CREATE INDEX IF NOT EXISTS sales_prospect_expiry ON sales_prospect_simulations(expires_at);
CREATE TRIGGER IF NOT EXISTS sales_prospect_initial BEFORE INSERT ON sales_prospect_simulations WHEN NEW.status!='identified' OR NEW.version!=0 OR NEW.updated_at!=NEW.created_at BEGIN SELECT RAISE(ABORT,'Invalid initial state'); END;
CREATE TRIGGER IF NOT EXISTS sales_prospect_guard BEFORE UPDATE ON sales_prospect_simulations WHEN NEW.reference IS NOT OLD.reference OR NEW.score IS NOT OLD.score OR NEW.snapshot_json IS NOT OLD.snapshot_json OR NEW.created_at IS NOT OLD.created_at OR NEW.expires_at IS NOT OLD.expires_at OR NEW.version!=OLD.version+1 OR NEW.updated_at<OLD.updated_at OR NEW.updated_at>=OLD.expires_at OR NOT ((OLD.status='identified' AND NEW.status IN ('qualified','lost')) OR (OLD.status='qualified' AND NEW.status IN ('proposal_ready','lost')) OR (OLD.status='proposal_ready' AND NEW.status IN ('won_simulated','lost'))) BEGIN SELECT RAISE(ABORT,'Invalid transition'); END;
CREATE TRIGGER IF NOT EXISTS sales_prospect_created AFTER INSERT ON sales_prospect_simulations BEGIN INSERT INTO sales_prospect_events VALUES(NEW.reference,NEW.version,NULL,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS sales_prospect_updated AFTER UPDATE ON sales_prospect_simulations BEGIN INSERT INTO sales_prospect_events VALUES(NEW.reference,NEW.version,OLD.status,NEW.status,NEW.actor,NEW.updated_at); END;
