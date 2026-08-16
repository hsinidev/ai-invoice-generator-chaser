# Emerald Ledger — AI Invoice Generator & Overdue Chaser

<div align="center">

![Application ID](https://img.shields.io/badge/App%20ID-21-emerald?style=for-the-badge)
![Tauri v2](https://img.shields.io/badge/Tauri-v2.0-orange?style=for-the-badge&logo=tauri)
![Rust Engine](https://img.shields.io/badge/Rust-Chrono%20Chaser%20Daemon-red?style=for-the-badge&logo=rust)
![React 19](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)
![Payments](https://img.shields.io/badge/Checkout-Stripe%20%7C%20Instant%20QR-teal?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Production%20Ready-green?style=for-the-badge)

**Automated Overdue Accounts Receivable Escalation, Branded Vector PDF Generation, and Polite AI Payment Reminders.**

[Live Documentation](https://hsini.dev) • [Architecture Spec](./SPEC.md) • [Report Issue](https://github.com/hsinidev/50-exe-projects/issues)

</div>

---

## ⚡ Overview

**Emerald Ledger (`21-ai-invoice-generator-chaser`)** is an enterprise billing workstation and automated accounts receivable recovery cockpit engineered for Agencies, Technical Consultants, and B2B SaaS Founders. Powered by **Tauri v2**, an embedded **Rust Chrono Overdue Chaser Daemon**, an **in-process Typst vector PDF generator**, **SQLite WAL financial ledger storage**, and a **React 19 Emerald Ledger Studio**, it cuts Days Sales Outstanding (DSO) and recovers outstanding cashflow on autopilot.

---

## 🎨 Visual Identity: "Emerald Ledger (Invoice Engine & Chaser Cockpit)"

- **Deep Slate Obsidian (`#080b0e`)**: High-contrast financial canvas.
- **Dark Accounts Ledger Panels (`#10161c` / `#18222a`)**: Elevated invoice rows and escalation ladder cards.
- **Paid Status Emerald (`#10b981`)**: Paid badges and primary creation actions.
- **Approaching Due Amber (`#f59e0b`)**: 3-day warning indicators.
- **Critical Overdue Rose (`#f43f5e`)**: 30+ days overdue escalation alerts.
- **Action Teal (`#14b8a6`)**: Payment links and email dispatch triggers.

---


---

## 📸 Application Showcase

![Emerald Ledger — AI Invoice Generator & Overdue Chaser](./21.png)

---

## 🌟 Key Capabilities & Highlights

- 📈 **Real-Time Accounts Receivable Telemetry**: Live tracking of Outstanding AR (`$42,800`), Overdue (`$12,450`), and Collected Revenue (`$68,200`).
- 🪜 **3-Stage Overdue Escalation Ladder**:
  - `Stage 1: Friendly Nudge`: Polite pre-due and 1-7 day overdue reminders.
  - `Stage 2: Firm Follow-Up`: 8-21 day overdue alerts with direct Stripe payment link.
  - `Stage 3: Final Demand`: 30+ day overdue notices with automated 5% late fee calculations.
- 📄 **In-Process Vector PDF Invoice Generator**: Typst-powered instant vector PDF generation with custom tax tables, client details, and QR payment codes.
- ✉️ **Multi-Channel Dispatch**: 1-click reminder delivery via SendGrid SMTP and WhatsApp Cloud API.
- 📊 **2-Format Ledger Exporters**: 1-click export to Invoice Ledger CSV (`.csv`) and Invoices Backup JSON (`.json`).
- 📦 **100% Offline Standalone Windows Executable**: Zero external server runtime requirement with embedded SQLite storage.

---

## 🏗️ Architecture & Pipeline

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

## 🗄️ Database Schema & Storage Protocol

| Table Name | Description | Key Indexes |
| :--- | :--- | :--- |
| `clients` | Client company names, billing emails, tax IDs, and payment terms | Primary Key |
| `invoices` | Invoice numbers, issue/due dates, totals, and escalation stages | `idx_invoices_status` |
| `invoice_items` | Itemized task descriptions, quantities/hours, and unit rates | Cascading `invoice_id` |

---

## 📦 Dual-Distribution Directory Structure

```
apps/21-ai-invoice-generator-chaser/dist/
├── desktop/
│   └── 21-ai-invoice-generator-chaser.exe     # Standalone Offline Windows Binary
└── web/
    ├── index.html                             # Production SPA entrypoint
    ├── profile.png                            # Developer Avatar Asset
    └── assets/                                # Optimized JS/CSS bundles
```

---

## 🛠️ Getting Started

### 1. Run in Development Mode
```bash
# Start frontend dev server
pnpm dev

# Run native desktop app via Tauri
pnpm tauri dev
```

### 2. Build Standalone Offline Executable
```bash
pnpm tauri build --no-bundle
```

---

## 👨‍💻 Author & Lead Architect

**HSINI MOHAMED**  
*Lead Systems Architect & Full-Stack Developer*

- 🌐 **Master Portfolio**: [https://hsini.dev](https://hsini.dev)
- 🐙 **GitHub**: [@hsinidev](https://github.com/hsinidev)
- 💼 **LinkedIn**: [in/hsinidev](https://linkedin.com/in/hsinidev/)
- 🐦 **Twitter / X**: [@hsini_dev](https://twitter.com/hsini_dev)
- 📬 **Direct Contact**: [contact@hsini.dev](mailto:contact@hsini.dev)

---

## 📄 License
This project is licensed under the **MIT License**.
