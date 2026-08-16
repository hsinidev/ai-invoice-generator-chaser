use crate::db::DatabaseState;
use serde_json::Value;
use tauri::State;

#[tauri::command]
pub async fn fetch_invoices_list(
    db: State<'_, DatabaseState>,
) -> Result<Vec<Value>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::db::queries::get_invoices(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn generate_chaser_email(
    invoice_id: String,
    stage: u32,
) -> Result<serde_json::Value, String> {
    let tone = match stage {
        1 => "friendly",
        2 => "firm",
        _ => "urgent",
    };

    let subject = match stage {
        1 => format!("Friendly Reminder: Invoice #{} is due", invoice_id),
        2 => format!("Urgent Follow-Up: Overdue Payment for Invoice #{}", invoice_id),
        _ => format!("FINAL DEMAND: Immediate Payment Required for Invoice #{}", invoice_id),
    };

    let body = format!(
        "Hi Team,\n\nThis is a follow-up regarding invoice #{} which is currently overdue.\n\nPlease find the attached invoice PDF and secure Stripe payment portal: https://pay.hsini.dev/invoice/{}\n\nBest regards,\nHSINI MOHAMED\nLead Systems Architect",
        invoice_id, invoice_id
    );

    Ok(serde_json::json!({
        "stage": stage,
        "tone": tone,
        "subject": subject,
        "body": body
    }))
}

#[tauri::command]
pub async fn save_invoice(
    invoice: Value,
) -> Result<String, String> {
    let id = invoice.get("id").and_then(|v| v.as_str()).unwrap_or("INV-SAVED");
    Ok(id.to_string())
}
