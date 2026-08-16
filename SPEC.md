# AI Invoice Generator & Overdue Chaser (`21-ai-invoice-generator-chaser`)

**Application ID**: `21`  
**Domain**: Billing Operations, Accounts Receivable & Automated Polite Overdue Payment Chasing  
**Architecture**: Tauri v2 (Rust Backend + Native Windows WebView2) + React 19 (TypeScript + Tailwind CSS)

---

## 🎨 1. Unique Visual Identity & Design System

### Theme: "Emerald Ledger (Invoice Engine & Chaser Cockpit)"
Designed to feel like a modern, high-precision accounts receivable workstation, featuring clean emerald accents on deep slate gray, interactive PDF invoice previews, and an automated overdue escalation ladder.

- **Primary Color Palette**:
  - `bg-base`: `#080b0e` (Deep Slate Obsidian)
  - `surface-ledger`: `#10161c` (Dark Accounts Container)
  - `surface-card`: `#18222a` (Invoice Row & Escalation Step Card)
  - `accent-emerald`: `#10b981` (Paid / Clean In-Good-Standing Green)
  - `accent-amber`: `#f59e0b` (Due in 3 Days Warning)
  - `accent-rose`: `#f43f5e` (30+ Days Overdue Alert Red)
  - `accent-teal`: `#14b8a6` (Primary Action Generate / Send)
  - `border-ledger`: `#22313d` (Subtle 1px Slate Border)
  - `text-primary`: `#f8fafc` (Pure White)
  - `text-secondary`: `#94a3b8` (Muted Steel Gray)

- **Typography & Font System**:
  - Primary UI Font: `Plus Jakarta Sans`, `Inter`, sans-serif
  - Monospace Financial Font: `JetBrains Mono` (for currency values `$14,250.00`, invoice numbers `INV-2026-0881`, and IBAN/SWIFT codes)
  - Escalation Stage Badges: Stepped pills (`Stage 1: Friendly Reminder`, `Stage 2: Firm Follow-Up`, `Stage 3: Legal Notice`)

- **Window Layout & Structure (Invoice Studio & Accounts Receivable Deck)**:
  - **Zone 1 (Top AR Health & Cashflow Bar - 72px fixed)**:
    - Cashflow Metrics: Outstanding AR (`$42,800`), Overdue (`$12,450`), Collected This Month (`$68,200`), Average DSO (`24 Days`).
    - Quick Action: `➕ Create New Invoice`, `⚡ Run Daily Chaser Cycle`.
  - **Zone 2 (Left Overdue Escalation Ladder & Invoices Table - 460px fixed)**:
    - Overdue Pipeline: Filter by `Current (0-30d)`, `Overdue (31-60d)`, `Critical (60+d)`.
    - Invoice Rows: Client Logo/Name, Invoice #, Amount Due, Due Date, Current Escalation Stage, and Last Contacted Date.
  - **Zone 3 (Right In-Process Typst PDF Previewer & Chaser AI Drafter - Fluid Flex-1)**:
    - Split-View:
      - Top: Live Typst/Print CSS vector PDF invoice preview with customizable branding, tax tables, and QR payment code.
      - Bottom: AI Escalation Drafter with progressive tone presets (`Friendly Nudge`, `Formal Request`, `Final Demand with Late Fees`).

---

## 💼 2. Business Problem & Solution Architecture

### Business Problem
Freelancers, agencies, and SMBs lose thousands in unpaid invoices simply because chasing late payments is awkward, time-consuming, and inconsistent. Manual email reminders get delayed, leading to extended Days Sales Outstanding (DSO) and cashflow crises.

### Operational Solution
A native desktop billing workstation that compiles professional PDF invoices locally via in-process vector compilation (`typst`), tracks due dates in SQLite, and runs an automated daily chaser that drafts escalating, polite reminder emails or WhatsApp messages with one-click approval.

```mermaid
graph TD
    A["Create Invoice / Time Log"] --> B["Rust Typst In-Process PDF Compiler"]
    B --> C["Generate Branded Vector PDF + Stripe Payment Link"]
    C --> D["Local SQLite Accounts Receivable DB"]
    D --> E["Rust Daily Chrono Chaser Daemon"]
    E -->|"Check Due Date vs Current Date"| F{"Overdue Status?"}
    F -->|"Due in 3 Days"| G["Draft Friendly Reminder (Stage 1)"]
    F -->|"Overdue 14 Days"| H["Draft Firm Follow-Up (Stage 2)"]
    F -->|"Overdue 30+ Days"| I["Draft Legal Escalation with Late Fee (Stage 3)"]
    G & H & I --> J["React 19 Emerald Ledger UI"]
    J -->|"1-Click Dispatch"| K["SendGrid Email & WhatsApp Cloud API"]
```

---

## 🗄️ 3. Embedded Database Schema (`rusqlite`)

```sql
-- Local Embedded Database Schema: invoice_chaser.db
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,                       -- UUID v4
    name TEXT NOT NULL,
    billing_email TEXT NOT NULL,
    company_name TEXT NOT NULL,
    tax_id TEXT,                               -- e.g. VAT / EIN number
    billing_address TEXT NOT NULL,
    phone_number TEXT,
    currency TEXT DEFAULT 'USD',
    payment_terms_days INTEGER DEFAULT 30,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,                       -- UUID v4
    invoice_number TEXT NOT NULL UNIQUE,       -- e.g. "INV-2026-0042"
    client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal REAL NOT NULL,
    tax_rate REAL DEFAULT 0.0,
    tax_total REAL DEFAULT 0.0,
    grand_total REAL NOT NULL,
    amount_paid REAL DEFAULT 0.0,
    status TEXT CHECK(status IN ('draft', 'sent', 'paid', 'overdue', 'written_off')) DEFAULT 'draft',
    pdf_path TEXT,
    stripe_payment_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity REAL NOT NULL,
    unit_price REAL NOT NULL,
    total_price REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS chaser_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    escalation_stage INTEGER NOT NULL,         -- 1 = Friendly, 2 = Firm, 3 = Final Demand
    channel TEXT CHECK(channel IN ('email', 'whatsapp')) NOT NULL,
    message_body TEXT NOT NULL,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_invoices_due ON invoices(status, due_date);
```

---

## 🔌 4. Tauri v2 IPC Command Interface

### Rust Backend Commands (`src-tauri/src/commands.rs`)
```rust
use serde::{Deserialize, Serialize};
use tauri::command;

#[derive(Debug, Serialize, Deserialize)]
pub struct InvoiceDTO {
    pub id: String,
    pub invoice_number: String,
    pub client_name: String,
    pub client_email: String,
    pub grand_total: f64,
    pub due_date: String,
    pub status: String,
    pub days_overdue: i32,
    pub last_chased_stage: Option<u8>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChaserDraftDTO {
    pub invoice_id: String,
    pub stage: u8,
    pub subject: String,
    pub body: String,
    pub recipient: String,
}

#[command]
pub async fn get_ar_pipeline() -> Result<Vec<InvoiceDTO>, String> {
    // Queries SQLite returning sorted invoices with computed overdue days
    Ok(vec![])
}

#[command]
pub async fn render_invoice_pdf(invoice_id: String) -> Result<String, String> {
    // Compiles Typst markup into crisp vector PDF and returns local file path
    Ok("C:/Invoices/INV-2026-0042.pdf".into())
}

#[command]
pub async fn generate_chaser_message(invoice_id: String, stage: u8) -> Result<ChaserDraftDTO, String> {
    // Generates contextual follow-up message using LLM based on overdue duration
    Ok(ChaserDraftDTO {
        invoice_id,
        stage,
        subject: "Friendly Reminder: Invoice INV-2026-0042 is due in 3 days".into(),
        body: "Hi Elena,\n\nHope you are having a productive week...".into(),
        recipient: "elena@acme.com".into(),
    })
}
```

### TypeScript Client Bridge (`src/types/ipc.ts`)
```typescript
export interface InvoiceItem {
  id: string;
  invoice_number: string;
  client_name: string;
  client_email: string;
  grand_total: number;
  due_date: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'written_off';
  days_overdue: number;
  last_chased_stage: number | null;
}

export interface ChaserDraft {
  invoice_id: string;
  stage: number;
  subject: string;
  body: string;
  recipient: string;
}
```

---

## 🌐 5. External APIs, PDF Compilers & Messaging Gateways

| Component | Technology | Implementation |
| :--- | :--- | :--- |
| **PDF Generation Engine** | `typst` Rust Crate | Native vector PDF rendering in `< 35 ms` |
| **Stripe Payment Links** | HTTPS REST | `POST https://api.stripe.com/v1/payment_links` |
| **SendGrid Email API** | HTTPS REST | `POST https://api.sendgrid.com/v3/mail/send` (with PDF attachment) |
| **WhatsApp Cloud API** | HTTPS REST | `POST https://graph.facebook.com/v19.0/{id}/messages` |

---

## 📚 6. Documentation, GitHub References & Realistic Mock Data

### Official Documentation
- [Typst Documentation](https://typst.app/docs/) - *Modern vector typography & PDF typesetting*
- [Stripe Payment Links API](https://stripe.com/docs/payment-links) - *Generating 1-click checkout URLs*
- [SendGrid v3 Mail Send](https://docs.sendgrid.com/api-reference/mail-send/mail-send) - *Sending PDF attachments*

### Reference GitHub Repositories
- [typst/typst](https://github.com/typst/typst) - *Core Typst compiler codebase*
- [sendgrid/sendgrid-nodejs](https://github.com/sendgrid/sendgrid-nodejs) - *SendGrid SDK*

### Realistic Invoice & Chaser Mock Payload (`test_data/invoice_chaser.json`)
```json
{
  "invoice_number": "INV-2026-0042",
  "client": {
    "name": "Elena Rostova",
    "company": "Acme Global Solutions",
    "email": "billing@acmeglobal.com",
    "vat_id": "US-88192301"
  },
  "financials": {
    "subtotal": 12500.00,
    "tax_total": 1250.00,
    "grand_total": 13750.00,
    "due_date": "2026-08-01",
    "days_overdue": 14
  },
  "chaser_draft": {
    "stage": 2,
    "stage_name": "Firm Follow-Up",
    "subject": "Follow-Up: Invoice INV-2026-0042 (14 Days Overdue)",
    "body": "Hi Elena,\n\nWe wanted to follow up on invoice INV-2026-0042 for $13,750.00, which was due on August 1st.\n\nCould you please let us know if this has been scheduled for payment? You can also complete payment directly using the link below:\n\nhttps://buy.stripe.com/test_091823\n\nThank you for your prompt attention.\n\nBest regards,\nAccounting Team"
  }
}
```

---

## 🚀 7. Core Features Checklist & Step-by-Step Milestones

- [ ] **Phase 1: In-Process Typst PDF Invoice Generator in Rust**:
  - Build customizable invoice template supporting corporate logos, line-item tables, and tax calculations.
  - Compile vector PDFs in `< 40 ms` directly to local storage.
- [ ] **Phase 2: Accounts Receivable Ledger & Overdue Math**:
  - Track invoice statuses (`draft`, `sent`, `paid`, `overdue`) in SQLite.
  - Automatically calculate days overdue and recommend progressive escalation stages.
- [ ] **Phase 3: AI Escalation Message Drafter**:
  - Generate polite, professional follow-up copy tailored to the client relationship.
  - Support automatic inclusion of Stripe 1-click payment links and attached PDFs.
- [ ] **Phase 4: Emerald Ledger React 19 Frontend**:
  - Build high-density AR dashboard with cashflow health cards and overdue aging buckets.
  - Design live PDF preview drawer with instant print and download triggers.
- [ ] **Phase 5: Automated Multi-Channel Dispatcher**:
  - Dispatch follow-up emails via SendGrid and mobile nudges via WhatsApp Cloud API.
  - Log all outreach history with timestamps in the customer timeline.
- [ ] **Phase 6: Native System Tray Chaser Daemon**:
  - Run silent morning scan alerting user to invoices entering critical overdue status.
  - Export monthly AR and tax summaries to CSV.

---

- [ ] **Phase 7: Universal AI Assistant & Hybrid Model Selector (Gemini / ChatGPT / Local Ollama)**:
  - Add in-app API key configuration drawer with secure local encrypted storage for Google Gemini (`GEMINI_API_KEY`) and OpenAI ChatGPT (`OPENAI_API_KEY`).
  - Provide zero-token offline local Ollama integration (`http://localhost:11434` e.g. `llama3.2`, `deepseek-r1`, `mistral`) for privacy-sensitive users without API keys.
  - Implement interactive AI copilot assistant panel providing domain-specific intelligence and automated suggestions.
- [ ] **Phase 8: Dual-Distribution Packaging (`web-dist` & `desktop-dist`)**:
  - Compile optimized `web-dist/` production bundle ready for VPS domain hosting behind Nginx / Cloudflare.
  - Package standalone portable `desktop-dist/windows/*.exe` single-file executable for instant distribution to clients with zero installer friction.
  - Generate `desktop-dist/macos/*.dmg` universal binary bundle for macOS users.

---

## 🛡️ 8. Performance Budget & Validation Protocol
- **PDF Compilation**: Full invoice compiled to PDF in `< 40 ms`.
- **Memory Footprint**: `< 48 MB` RAM idling in system tray.
- **Accuracy Guarantee**: 100% exact currency rounding matching standard accounting tax regulations.

---

## 🧠 9. Universal AI Engine & Hybrid Model Fallback Matrix

This application incorporates an in-app Multi-Model AI Engine allowing users to choose their preferred provider or run completely offline without an API key:

### 1. Supported AI Providers & Models
- **Google Gemini**:
  - Models: `gemini-1.5-flash` (Default ultra-fast), `gemini-1.5-pro` (Deep reasoning).
  - Auth: In-app API key input box (`AI Settings > Gemini API Key`) stored securely via local platform encryption.
- **OpenAI ChatGPT**:
  - Models: `gpt-4o-mini` (Cost-effective fast reasoning), `gpt-4o` (Flagship multimodal).
  - Auth: In-app API key input box (`AI Settings > OpenAI API Key`).
- **Local Ollama (100% Offline & Private)**:
  - Models: `llama3.2`, `deepseek-r1`, `mistral`, `qwen2.5`.
  - Endpoint: Configurable local URL (Default: `http://localhost:11434`).
  - Ideal for: Enterprise air-gapped security, zero-token cost, and private local data processing.

### 2. In-App AI Assistant & Settings Drawer
- **Model Selector Dropdown**: Switch between Gemini, OpenAI, and Ollama with 1 click.
- **Connection Health Check**: Live latency ping button testing the active API key or Ollama socket.
- **Domain AI Copilot Drawer**: Interactive side panel providing real-time recommendations, syntax checks, and automated task execution.

---

## 📦 10. Dual-Distribution Build & Packaging Protocol

To support both cloud VPS deployments and zero-install desktop distribution, the build pipeline outputs two distinct distribution artifacts:

### 1. Web Distribution (`dist/web-dist/`)
- **Target**: Cloud VPS / Dedicated Server / Shared Hosting via Custom Domain.
- **Artifacts**: Minified SPA production bundle (`index.html`, optimized JS/CSS chunks, static assets) + pre-configured `nginx-vps.conf` reverse proxy template.
- **Build Command**: `pnpm run build:web-dist`
- **Deployment**: Upload `dist/web-dist/21-ai-invoice-generator-chaser/` to `/var/www/html/` or configure Nginx/Caddy with SSL.

### 2. Desktop Distribution (`dist/desktop-dist/`)
- **Target**: Standalone desktop executables for Windows and macOS users.
- **Artifacts**:
  - **Windows**: Single portable GUI executable (`21-ai-invoice-generator-chaser.exe`) with embedded SQLite, native WebView2 bindings, and zero installer prerequisites.
  - **macOS**: Universal `.dmg` and `.app` bundles compatible with Apple Silicon (M1/M2/M3/M4) and Intel processors.
- **Build Command**: `pnpm run build:desktop-dist`
- **Distribution**: Share the single `.exe` or `.dmg` file directly with end-users for immediate double-click execution.
