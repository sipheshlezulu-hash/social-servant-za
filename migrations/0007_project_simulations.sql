-- Staging-only synthetic project delivery management.
CREATE TABLE IF NOT EXISTS project_simulations (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference GLOB 'DEMO-P-*'),
 service_id TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','active','completed','cancelled')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 actor TEXT NOT NULL CHECK(actor GLOB 'DEMO-*'),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 due_at TEXT NOT NULL CHECK(due_at>=created_at),
 expires_at TEXT NOT NULL CHECK(expires_at>due_at)
);
CREATE TABLE IF NOT EXISTS project_task_simulations (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference GLOB 'DEMO-T-*'),
 project_reference TEXT NOT NULL REFERENCES project_simulations(reference) ON DELETE CASCADE,
 milestone TEXT NOT NULL CHECK(milestone IN ('scope','build','review','handover')),
 assignee TEXT NOT NULL CHECK(assignee GLOB 'DEMO-*'),
 due_at TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_progress','blocked','done')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 actor TEXT NOT NULL CHECK(actor GLOB 'DEMO-*'),
 updated_at TEXT NOT NULL,
 UNIQUE(project_reference,milestone)
);
CREATE TABLE IF NOT EXISTS project_simulation_events (
 project_reference TEXT NOT NULL REFERENCES project_simulations(reference) ON DELETE CASCADE,
 entity_reference TEXT NOT NULL,
 version INTEGER NOT NULL,
 from_status TEXT,
 to_status TEXT NOT NULL,
 actor TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 PRIMARY KEY(entity_reference,version)
);
CREATE INDEX IF NOT EXISTS project_simulations_expiry ON project_simulations(expires_at);
CREATE INDEX IF NOT EXISTS project_tasks_parent ON project_task_simulations(project_reference);
CREATE TRIGGER IF NOT EXISTS project_initial BEFORE INSERT ON project_simulations
WHEN NEW.status!='planned' OR NEW.version!=0 OR NEW.created_at!=NEW.updated_at
BEGIN SELECT RAISE(ABORT,'Invalid project initial state'); END;
CREATE TRIGGER IF NOT EXISTS project_guard BEFORE UPDATE ON project_simulations
WHEN NEW.reference IS NOT OLD.reference OR NEW.service_id IS NOT OLD.service_id OR NEW.created_at IS NOT OLD.created_at OR NEW.due_at IS NOT OLD.due_at OR NEW.expires_at IS NOT OLD.expires_at OR NEW.version!=OLD.version+1 OR NEW.updated_at<OLD.updated_at OR NEW.updated_at>=OLD.expires_at OR NOT ((OLD.status='planned' AND NEW.status IN ('active','cancelled')) OR (OLD.status='active' AND NEW.status IN ('completed','cancelled'))) OR (NEW.status='completed' AND ((SELECT COUNT(*) FROM project_task_simulations WHERE project_reference=OLD.reference)!=4 OR EXISTS(SELECT 1 FROM project_task_simulations WHERE project_reference=OLD.reference AND status!='done')))
BEGIN SELECT RAISE(ABORT,'Invalid project transition or incomplete milestones'); END;
CREATE TRIGGER IF NOT EXISTS project_task_initial BEFORE INSERT ON project_task_simulations
WHEN NEW.status!='pending' OR NEW.version!=0 OR NOT EXISTS(SELECT 1 FROM project_simulations WHERE reference=NEW.project_reference AND status='planned' AND NEW.due_at BETWEEN created_at AND due_at AND NEW.updated_at BETWEEN created_at AND expires_at)
BEGIN SELECT RAISE(ABORT,'Invalid milestone'); END;
CREATE TRIGGER IF NOT EXISTS project_task_guard BEFORE UPDATE ON project_task_simulations
WHEN NEW.reference IS NOT OLD.reference OR NEW.project_reference IS NOT OLD.project_reference OR NEW.milestone IS NOT OLD.milestone OR NEW.assignee IS NOT OLD.assignee OR NEW.due_at IS NOT OLD.due_at OR NEW.version!=OLD.version+1 OR NEW.updated_at<OLD.updated_at OR NOT EXISTS(SELECT 1 FROM project_simulations WHERE reference=OLD.project_reference AND status='active' AND expires_at>NEW.updated_at) OR NOT ((OLD.status='pending' AND NEW.status='in_progress') OR (OLD.status='in_progress' AND NEW.status IN ('blocked','done')) OR (OLD.status='blocked' AND NEW.status='in_progress'))
BEGIN SELECT RAISE(ABORT,'Invalid task transition'); END;
CREATE TRIGGER IF NOT EXISTS project_event_created AFTER INSERT ON project_simulations BEGIN INSERT INTO project_simulation_events VALUES(NEW.reference,NEW.reference,NEW.version,NULL,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS project_event_updated AFTER UPDATE ON project_simulations BEGIN INSERT INTO project_simulation_events VALUES(NEW.reference,NEW.reference,NEW.version,OLD.status,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS project_task_event_created AFTER INSERT ON project_task_simulations BEGIN INSERT INTO project_simulation_events VALUES(NEW.project_reference,NEW.reference,NEW.version,NULL,NEW.status,NEW.actor,NEW.updated_at); END;
CREATE TRIGGER IF NOT EXISTS project_task_event_updated AFTER UPDATE ON project_task_simulations BEGIN INSERT INTO project_simulation_events VALUES(NEW.project_reference,NEW.reference,NEW.version,OLD.status,NEW.status,NEW.actor,NEW.updated_at); END;
