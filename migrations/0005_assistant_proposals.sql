-- Synthetic internal assistant review queue. No execution capability.
CREATE TABLE IF NOT EXISTS assistant_proposals (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference LIKE 'SSZA-A-TEST-%'),
 role TEXT NOT NULL CHECK(role IN ('sales','quotation','finance','operations')),
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json) AND length(snapshot_json)<=32768 AND json_extract(snapshot_json,'$.organisation')='SOCIAL SERVANT ZA' AND json_extract(snapshot_json,'$.role')=role AND json_extract(snapshot_json,'$.mode')='rules_only' AND json_extract(snapshot_json,'$.executionAllowed')=0 AND json_extract(snapshot_json,'$.requiresHumanApproval')=1),
 status TEXT NOT NULL DEFAULT 'proposed' CHECK(status IN ('proposed','in_review','approved_internal','rejected')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 synthetic INTEGER NOT NULL DEFAULT 1 CHECK(synthetic=1),
 execution_allowed INTEGER NOT NULL DEFAULT 0 CHECK(execution_allowed=0),
 actor TEXT NOT NULL CHECK(length(actor) BETWEEN 1 AND 128),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 expires_at TEXT NOT NULL CHECK(expires_at>created_at)
);
CREATE TABLE IF NOT EXISTS assistant_proposal_events (
 reference TEXT NOT NULL REFERENCES assistant_proposals(reference) ON DELETE CASCADE,
 version INTEGER NOT NULL,
 from_status TEXT,
 to_status TEXT NOT NULL,
 actor TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 PRIMARY KEY(reference,version)
);
CREATE INDEX IF NOT EXISTS assistant_proposals_expiry ON assistant_proposals(expires_at);
CREATE INDEX IF NOT EXISTS assistant_proposals_status ON assistant_proposals(status,updated_at);
CREATE TRIGGER IF NOT EXISTS assistant_proposals_initial BEFORE INSERT ON assistant_proposals
WHEN NEW.status!='proposed' OR NEW.version!=0 OR NEW.updated_at!=NEW.created_at
BEGIN SELECT RAISE(ABORT,'Invalid initial proposal state'); END;
CREATE TRIGGER IF NOT EXISTS assistant_proposals_immutable BEFORE UPDATE ON assistant_proposals
WHEN NEW.reference IS NOT OLD.reference OR NEW.role IS NOT OLD.role OR NEW.snapshot_json IS NOT OLD.snapshot_json OR NEW.synthetic IS NOT OLD.synthetic OR NEW.execution_allowed IS NOT OLD.execution_allowed OR NEW.created_at IS NOT OLD.created_at OR NEW.expires_at IS NOT OLD.expires_at
BEGIN SELECT RAISE(ABORT,'Proposal snapshot immutable'); END;
CREATE TRIGGER IF NOT EXISTS assistant_proposals_transition BEFORE UPDATE ON assistant_proposals
WHEN NEW.version!=OLD.version+1 OR NEW.updated_at<OLD.updated_at OR NEW.updated_at>=OLD.expires_at OR NOT ((OLD.status='proposed' AND NEW.status IN ('in_review','rejected')) OR (OLD.status='in_review' AND NEW.status IN ('approved_internal','rejected')))
BEGIN SELECT RAISE(ABORT,'Invalid proposal transition'); END;
CREATE TRIGGER IF NOT EXISTS assistant_proposals_created AFTER INSERT ON assistant_proposals
BEGIN INSERT INTO assistant_proposal_events VALUES(NEW.reference,NEW.version,NULL,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS assistant_proposals_updated AFTER UPDATE ON assistant_proposals
BEGIN INSERT INTO assistant_proposal_events VALUES(NEW.reference,NEW.version,OLD.status,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS assistant_proposals_snapshot_required BEFORE INSERT ON assistant_proposals
WHEN json_type(NEW.snapshot_json,'$.organisation') IS NOT 'text' OR json_extract(NEW.snapshot_json,'$.organisation') IS NOT 'SOCIAL SERVANT ZA' OR json_extract(NEW.snapshot_json,'$.role') IS NOT NEW.role OR json_extract(NEW.snapshot_json,'$.mode') IS NOT 'rules_only' OR json_type(NEW.snapshot_json,'$.executionAllowed') IS NOT 'false' OR json_type(NEW.snapshot_json,'$.requiresHumanApproval') IS NOT 'true' OR json_extract(NEW.snapshot_json,'$.status') IS NOT 'proposed' OR json_type(NEW.snapshot_json,'$.output') IS NOT 'object'
BEGIN SELECT RAISE(ABORT,'Invalid proposal snapshot'); END;
