pub const CREATE_SCHEMA_SQL: &str = r#"
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    billing_email TEXT NOT NULL,
    company_name TEXT NOT NULL,
    tax_id TEXT,
    billing_address TEXT NOT NULL,
    phone_number TEXT,
    currency TEXT DEFAULT 'USD',
    payment_terms_days INTEGER DEFAULT 30,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL UNIQUE,
    client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal REAL NOT NULL,
    tax_rate REAL DEFAULT 0.0,
    tax_total REAL DEFAULT 0.0,
    grand_total REAL NOT NULL,
    amount_paid REAL DEFAULT 0.0,
    status TEXT CHECK(status IN ('draft', 'sent', 'paid', 'overdue', 'written_off')) DEFAULT 'draft',
    escalation_stage INTEGER DEFAULT 1,
    last_chased_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity REAL NOT NULL,
    unit_price REAL NOT NULL,
    line_total REAL NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status, due_date);
"#;
