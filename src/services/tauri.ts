import { 
  Invoice, 
  ChaserDraft 
} from '../types/ipc';

export const isTauriEnvironment = (): boolean => {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
};

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'INV-001',
    invoice_number: 'INV-2026-0042',
    client_name: 'Starlight Media Ventures',
    client_email: 'billing@starlightmedia.com',
    issue_date: '2026-07-01',
    due_date: '2026-07-31',
    amount: 14250.00,
    status: 'overdue',
    days_overdue: 16,
    escalation_stage: 2,
    last_chased_at: '2026-08-10',
    items: [
      { description: 'High-Performance Rust Desktop Automation Architecture', hours_or_qty: 45, rate: 250, amount: 11250 },
      { description: 'Tauri v2 Native Bridge Integration & SQLite WAL indexing', hours_or_qty: 12, rate: 250, amount: 3000 }
    ]
  },
  {
    id: 'INV-002',
    invoice_number: 'INV-2026-0043',
    client_name: 'Nexus Cloud Systems',
    client_email: 'ap@nexuscloud.io',
    issue_date: '2026-07-15',
    due_date: '2026-08-14',
    amount: 8800.00,
    status: 'overdue',
    days_overdue: 2,
    escalation_stage: 1,
    last_chased_at: null,
    items: [
      { description: 'Vector Embeddings Pipeline & Offline Agent Swarm Integration', hours_or_qty: 32, rate: 275, amount: 8800 }
    ]
  },
  {
    id: 'INV-003',
    invoice_number: 'INV-2026-0044',
    client_name: 'Quantum Health AI',
    client_email: 'finance@quantumhealth.ai',
    issue_date: '2026-08-01',
    due_date: '2026-08-31',
    amount: 19750.00,
    status: 'sent',
    days_overdue: 0,
    escalation_stage: 1,
    last_chased_at: null,
    items: [
      { description: 'Enterprise Single-File Offline Executable Compilation Suite', hours_or_qty: 79, rate: 250, amount: 19750 }
    ]
  },
  {
    id: 'INV-004',
    invoice_number: 'INV-2026-0040',
    client_name: 'Vanguard FinTech Labs',
    client_email: 'accounts@vanguardlabs.com',
    issue_date: '2026-06-15',
    due_date: '2026-07-15',
    amount: 24500.00,
    status: 'paid',
    days_overdue: 0,
    escalation_stage: 1,
    last_chased_at: '2026-07-14',
    items: [
      { description: 'Cryptographic Ed25519 License Signer & Stripe Webhook Engine', hours_or_qty: 98, rate: 250, amount: 24500 }
    ]
  }
];

export async function fetchInvoicesList(): Promise<Invoice[]> {
  if (isTauriEnvironment()) {
    try {
      const core = await import('@tauri-apps/api/core');
      return await core.invoke<Invoice[]>('fetch_invoices_list');
    } catch (e) {
      console.warn('Tauri IPC fetch_invoices_list fallback:', e);
    }
  }
  return INITIAL_INVOICES;
}

export async function generateChaserEmail(invoiceId: string, stage: number): Promise<ChaserDraft> {
  if (isTauriEnvironment()) {
    try {
      const core = await import('@tauri-apps/api/core');
      return await core.invoke<ChaserDraft>('generate_chaser_email', { invoiceId, stage });
    } catch (e) {
      console.warn('Tauri IPC generate_chaser_email fallback:', e);
    }
  }

  const tone = stage === 1 ? 'friendly' : stage === 2 ? 'firm' : 'urgent';
  const subject = stage === 1 
    ? 'Friendly Reminder: Invoice #INV-2026-0042 is due'
    : stage === 2 
    ? 'Urgent Follow-Up: Overdue Payment for Invoice #INV-2026-0042'
    : 'FINAL NOTICE: Overdue Payment Required for Invoice #INV-2026-0042';

  const body = `Hi Team,\n\nThis is a follow-up regarding invoice #INV-2026-0042 for $14,250.00, which was due on July 31, 2026.\n\nPlease find the attached invoice PDF and secure Stripe direct payment link: https://pay.hsini.dev/inv/0042\n\nBest regards,\nHSINI MOHAMED\nLead Systems Architect`;

  return { stage, tone, subject, body };
}
