# Comprehensive User Guide & Technical Manual: AI Invoice Generator & Chaser (`Emerald Ledger`)

Welcome to the comprehensive documentation manual for **Emerald Ledger** (Autonomous Invoice Generation, Ticking Accounts Receivable (AR) Aging Engine, Empathetic AI Escalation Chaser, and Multi-Gateway Payment Reconciliation Workstation).

---

## 1. Executive Overview & Problem Solved

Late customer payments create cash flow volatility for agencies, consultancies, and SaaS businesses. Manually tracking aging receivables ($30, 60, 90+$ days past due) and sending repetitive payment reminder emails is uncomfortable, time-consuming, and inconsistent.

**Emerald Ledger** automates receivables collection with:
1. **Automated PDF Invoice Generator**: Generates pixel-perfect, branded PDF invoices with embedded Stripe/PayPal payment links.
2. **Dynamic Accounts Receivable Aging Engine**: Visualizes cash flow aging into Current, 30-Day, 60-Day, and 90+ Day overdue buckets.
3. **Progressive AI Chaser Sequences**: Automatically adjusts tone from *Polite Reminder* (Day +3) to *Firm Inquiries* (Day +15) to *Formal Legal Notice* (Day +45).
4. **Instant Payment Reconciliation**: Automatically pauses chase sequences the moment an invoice payment is received.

---

## 2. System Architecture & Receivables Flow

```mermaid
graph TD
    A["Client Work Orders / Billable Hours"] --> B["Automated PDF Invoice Generator"]
    B --> C["AR Aging Clock & Schedule Engine (SQLite WAL)"]
    C --> D{"Invoice Paid?"}
    D -->|Yes| E["Payment Reconciled & Receipt Dispatched"]
    D -->|No (Overdue)| F["Progressive AI Chaser Engine (Polite -> Firm -> Legal)"]
    F --> G["React 19 Tri-Zone AR Dashboard"]
    G --> H["1-Click Email & SMS Chase Dispatch"]
```

---

## 3. Tri-Zone UI Command Center Breakdown

```
+------------------------------------------------------------------------------------------------+
|  EMERALD LEDGER v2.0  [🟢 AR Total: $84,200] [⚠️ Overdue: $14,500] [⏱️ Avg DSO: 24 Days]       |
+----------------------+---------------------------------------+---------------------------------+
|  ZONE 1: AR AGING    |  ZONE 2: INVOICE CANVAS & LINE ITEMS  |  ZONE 3: AI CHASER SEQUENCE     |
|                      |                                       |                                 |
|  📊 [Aging Buckets]  |  Invoice #INV-2026-084                |  [Progressive Chase Stage: 2]   |
|  • Current: $69,700  |  Client: Nexus Enterprise Ltd.        |  Tone: Firm & Professional      |
|  • 30 Days: $9,200   |  Due Date: 15 Days Ago (Overdue)      |                                 |
|  • 60 Days: $3,800   |  Amount: $4,500.00 USD                |  AI Generated Draft:            |
|  • 90+ Days: $1,500  |                                       |  "Dear Nexus Finance Team,      |
|                      |  Line Items:                          |   Regarding Invoice #084 for    |
|  📁 [Invoices List]  |  1. Q3 Security Audit: $3,500.00      |   $4,500.00 which was due on    |
|  • #INV-084 ($4.5k)  |  2. Incident Retrospective: $1,000.00 |   Aug 1st. Please confirm the   |
|    [Status: 15d Over]|                                       |   scheduled payment date..."    |
|  • #INV-085 ($1.2k)  |  [ PDF Preview & Payment Link Badge ] |                                 |
|                      |  [ https://pay.emerald.io/inv_084 ]   |  [⚡ 1-Click Send Chase Email]  |
|  [➕ New Invoice]    |                                       |  [ 📱 Send SMS Reminder ]       |
+----------------------+---------------------------------------+---------------------------------+
```

---

## 4. Database Schema & Data Models

```sql
CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL UNIQUE,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    total_amount REAL NOT NULL,
    paid_amount REAL DEFAULT 0.0,
    status TEXT NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'partially_paid', 'paid', 'overdue'
    payment_link_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_invoices_due ON invoices(due_date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
```

---

## 5. Tauri Native IPC Command API

| Command | Request Payload | Return Type |
| :--- | :--- | :--- |
| `get_ar_summary` | `{}` | `ArSummaryReport` |
| `generate_invoice_pdf` | `{ invoice_data: InvoiceInput }` | `String` |
| `generate_chaser_email`| `{ invoice_id: String, stage: u32 }` | `ChaserDraftPayload` |
| `record_invoice_payment`| `{ invoice_id: String, amount: f64 }`| `Result<(), String>` |
