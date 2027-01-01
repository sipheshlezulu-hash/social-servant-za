CREATE TABLE IF NOT EXISTS ss_pay_demo_invoices (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL UNIQUE, reference TEXT NOT NULL UNIQUE,
 service TEXT NOT NULL, amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 10000000),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','simulated_paid')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS ss_pay_demo_ledger (
 id TEXT PRIMARY KEY, invoice_id TEXT NOT NULL UNIQUE REFERENCES ss_pay_demo_invoices(id),
 bank_tx_id TEXT NOT NULL UNIQUE, amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 mode TEXT NOT NULL CHECK(mode='simulation'),created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS ss_pay_demo_audit (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,event TEXT NOT NULL,invoice_id TEXT NOT NULL REFERENCES ss_pay_demo_invoices(id),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_created AFTER INSERT ON ss_pay_demo_invoices BEGIN INSERT INTO ss_pay_demo_audit(event,invoice_id) VALUES('demo_invoice_created',NEW.id); END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_validate BEFORE INSERT ON ss_pay_demo_ledger BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM ss_pay_demo_invoices WHERE id=NEW.invoice_id AND amount_cents=NEW.amount_cents AND status='pending') THEN RAISE(ABORT,'reconciliation mismatch') END;
END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_reconciled AFTER INSERT ON ss_pay_demo_ledger BEGIN
 UPDATE ss_pay_demo_invoices SET status='simulated_paid' WHERE id=NEW.invoice_id;
 INSERT INTO ss_pay_demo_audit(event,invoice_id) VALUES('demo_reconciled',NEW.invoice_id);
END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_ledger_no_update BEFORE UPDATE ON ss_pay_demo_ledger BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_ledger_no_delete BEFORE DELETE ON ss_pay_demo_ledger BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_audit_no_update BEFORE UPDATE ON ss_pay_demo_audit BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS ss_pay_demo_audit_no_delete BEFORE DELETE ON ss_pay_demo_audit BEGIN SELECT RAISE(ABORT,'append only'); END;
