-- Synthetic only, never apply to production.
CREATE TABLE IF NOT EXISTS checkout_simulations (
 reference TEXT PRIMARY KEY NOT NULL CHECK(reference LIKE 'SSZA-P-TEST-%'),
 invoice_reference TEXT NOT NULL REFERENCES invoice_simulations(reference) ON DELETE CASCADE,
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 1 AND 100000000000),
 currency TEXT NOT NULL DEFAULT 'ZAR' CHECK(currency='ZAR'),
 created_at TEXT NOT NULL,
 expires_at TEXT NOT NULL CHECK(expires_at>created_at),
 synthetic INTEGER NOT NULL DEFAULT 1 CHECK(synthetic=1)
);
CREATE INDEX IF NOT EXISTS checkout_simulations_expiry ON checkout_simulations(expires_at);
CREATE TRIGGER IF NOT EXISTS checkout_simulations_immutable BEFORE UPDATE ON checkout_simulations
BEGIN SELECT RAISE(ABORT,'Checkout mapping immutable'); END;
CREATE TRIGGER IF NOT EXISTS checkout_simulations_amount BEFORE INSERT ON checkout_simulations
WHEN NOT EXISTS (SELECT 1 FROM invoice_simulation_balances WHERE reference=NEW.invoice_reference AND simulated_balance_cents>=NEW.amount_cents AND expires_at>=NEW.expires_at)
BEGIN SELECT RAISE(ABORT,'Invalid checkout amount or invoice'); END;
