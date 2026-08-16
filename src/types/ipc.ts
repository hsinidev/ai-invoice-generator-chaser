export interface LineItem {
  description: string;
  hours_or_qty: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  client_name: string;
  client_email: string;
  issue_date: string;
  due_date: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  days_overdue: number;
  escalation_stage: 1 | 2 | 3;
  last_chased_at: string | null;
  items: LineItem[];
}

export interface ChaserDraft {
  stage: number;
  tone: 'friendly' | 'firm' | 'urgent';
  subject: string;
  body: string;
}
