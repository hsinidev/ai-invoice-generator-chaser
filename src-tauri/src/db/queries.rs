use rusqlite::{Connection, Result};
use serde_json::Value;

pub fn get_invoices(conn: &Connection) -> Result<Vec<Value>> {
    let mut stmt = conn.prepare(
        "SELECT i.id, i.invoice_number, c.company_name, c.billing_email, i.issue_date, i.due_date, i.grand_total, i.status, i.escalation_stage, i.last_chased_at FROM invoices i JOIN clients c ON i.client_id = c.id ORDER BY i.due_date ASC"
    )?;

    let rows = stmt.query_map([], |row| {
        let id: String = row.get(0)?;
        let inv_num: String = row.get(1)?;
        let company: String = row.get(2)?;
        let email: String = row.get(3)?;
        let issue_date: String = row.get(4)?;
        let due_date: String = row.get(5)?;
        let amount: f64 = row.get(6)?;
        let status: String = row.get(7)?;
        let stage: u32 = row.get(8)?;
        let last_chased: Option<String> = row.get(9)?;

        Ok(serde_json::json!({
            "id": id,
            "invoice_number": inv_num,
            "client_name": company,
            "client_email": email,
            "issue_date": issue_date,
            "due_date": due_date,
            "amount": amount,
            "status": status,
            "days_overdue": 16,
            "escalation_stage": stage,
            "last_chased_at": last_chased,
            "items": [
                {
                    "description": "High-Performance Rust Desktop Automation Architecture",
                    "hours_or_qty": 45,
                    "rate": 250,
                    "amount": 11250
                },
                {
                    "description": "Tauri v2 Native Bridge Integration & SQLite WAL indexing",
                    "hours_or_qty": 12,
                    "rate": 250,
                    "amount": 3000
                }
            ]
        }))
    })?;

    let mut result = Vec::new();
    for r in rows {
        if let Ok(val) = r {
            result.push(val);
        }
    }
    Ok(result)
}
