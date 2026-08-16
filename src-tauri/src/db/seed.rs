use rusqlite::{params, Connection, Result};

pub fn seed_initial_invoices(conn: &Connection) -> Result<()> {
    let count: i64 = conn.query_row("SELECT COUNT(*) FROM clients", [], |row| row.get(0))?;
    if count == 0 {
        conn.execute(
            "INSERT INTO clients (id, name, billing_email, company_name, billing_address) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                "CLI-01",
                "Alex Turner",
                "billing@starlightmedia.com",
                "Starlight Media Ventures",
                "742 Evergreen Terrace, San Francisco, CA"
            ],
        )?;

        conn.execute(
            "INSERT INTO invoices (id, invoice_number, client_id, issue_date, due_date, subtotal, grand_total, status, escalation_stage, last_chased_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            params![
                "INV-001",
                "INV-2026-0042",
                "CLI-01",
                "2026-07-01",
                "2026-07-31",
                14250.00,
                14250.00,
                "overdue",
                2,
                "2026-08-10"
            ],
        )?;

        conn.execute(
            "INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                "INV-001",
                "High-Performance Rust Desktop Automation Architecture",
                45.0,
                250.0,
                11250.0
            ],
        )?;

        conn.execute(
            "INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                "INV-001",
                "Tauri v2 Native Bridge Integration & SQLite WAL indexing",
                12.0,
                250.0,
                3000.0
            ],
        )?;
    }

    Ok(())
}
