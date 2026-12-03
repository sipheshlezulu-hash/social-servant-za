-- Synthetic financial ledger only. Never apply to production without approved redesign.
CREATE TABLE IF NOT EXISTS invoice_simulations (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference LIKE 'SSZA-I-TEST-%'),
 quote_reference TEXT NOT NULL UNIQUE CHECK(quote_reference LIKE 'SSZA-Q-%'),
 currency TEXT NOT NULL DEFAULT 'ZAR' CHECK(currency='ZAR'),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 1 AND 100000000000),
 issued_at TEXT NOT NULL,
 expires_at TEXT NOT NULL CHECK(expires_at>issued_at),
 synthetic INTEGER NOT NULL DEFAULT 1 CHECK(synthetic=1)
);
CREATE TABLE IF NOT EXISTS payment_simulations (
 event_reference TEXT PRIMARY KEY NOT NULL CHECK(event_reference LIKE 'SSZA-P-TEST-%'),
 invoice_reference TEXT NOT NULL REFERENCES invoice_simulations(reference) ON DELETE CASCADE,
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 1 AND 100000000000),
 recorded_at TEXT NOT NULL,
 synthetic INTEGER NOT NULL DEFAULT 1 CHECK(synthetic=1)
);
CREATE INDEX IF NOT EXISTS payment_simulations_invoice ON payment_simulations(invoice_reference);
CREATE INDEX IF NOT EXISTS invoice_simulations_expiry ON invoice_simulations(expires_at);
CREATE TRIGGER IF NOT EXISTS invoice_simulations_immutable BEFORE UPDATE ON invoice_simulations
BEGIN SELECT RAISE(ABORT,'Simulation invoice immutable'); END;
CREATE TRIGGER IF NOT EXISTS payment_simulations_immutable BEFORE UPDATE ON payment_simulations
BEGIN SELECT RAISE(ABORT,'Simulation payment immutable'); END;
CREATE TRIGGER IF NOT EXISTS payment_simulations_limit BEFORE INSERT ON payment_simulations
WHEN NOT EXISTS (SELECT 1 FROM invoice_simulations WHERE reference=NEW.invoice_reference AND expires_at>NEW.recorded_at AND issued_at<=NEW.recorded_at)
 OR NEW.amount_cents > (SELECT amount_cents FROM invoice_simulations WHERE reference=NEW.invoice_reference) - COALESCE((SELECT SUM(amount_cents) FROM payment_simulations WHERE invoice_reference=NEW.invoice_reference),0)
BEGIN SELECT RAISE(ABORT,'Invalid invoice or excess simulated payment'); END;
CREATE VIEW IF NOT EXISTS invoice_simulation_balances AS
SELECT i.reference,i.quote_reference,i.amount_cents,COALESCE(SUM(p.amount_cents),0) AS simulated_paid_cents,
 i.amount_cents-COALESCE(SUM(p.amount_cents),0) AS simulated_balance_cents,
 CASE WHEN COALESCE(SUM(p.amount_cents),0)=0 THEN 'unpaid' WHEN SUM(p.amount_cents)=i.amount_cents THEN 'paid' ELSE 'partially_paid' END AS simulated_status,
 i.expires_at
FROM invoice_simulations i LEFT JOIN payment_simulations p ON p.invoice_reference=i.reference GROUP BY i.reference;
