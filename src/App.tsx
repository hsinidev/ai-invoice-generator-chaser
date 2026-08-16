import { useState, useEffect } from 'react';
import { TopHealthBar } from './components/TopHealthBar';
import { LeftEscalationSidebar } from './components/LeftEscalationSidebar';
import { CenterInvoicePreview } from './components/CenterInvoicePreview';
import { RightChaserDrawer } from './components/RightChaserDrawer';
import { AISettingsModal } from './components/AISettingsModal';
import { DeveloperFooter } from './components/DeveloperFooter';
import { Invoice, ChaserDraft } from './types/ipc';
import { 
  fetchInvoicesList, 
  generateChaserEmail,
  INITIAL_INVOICES 
} from './services/tauri';

export function App() {
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(INITIAL_INVOICES[0].id);
  const [chaserDraft, setChaserDraft] = useState<ChaserDraft>({
    stage: 2,
    tone: 'firm',
    subject: 'Urgent Follow-Up: Overdue Payment for Invoice #INV-2026-0042',
    body: `Hi Team,\n\nThis is a follow-up regarding invoice #INV-2026-0042 for $14,250.00, which was due on July 31, 2026 (16 days overdue).\n\nPlease find the attached invoice PDF and secure Stripe direct payment link: https://pay.hsini.dev/invoice/INV-2026-0042\n\nBest regards,\nHSINI MOHAMED\nLead Systems Architect`
  });
  const [isAISettingsOpen, setIsAISettingsOpen] = useState(false);

  useEffect(() => {
    fetchInvoicesList().then((invs) => {
      if (invs && invs.length > 0) {
        setInvoices(invs);
      }
    });
  }, []);

  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId) || invoices[0];

  const handleSelectInvoice = async (invoice: Invoice) => {
    setSelectedInvoiceId(invoice.id);
    const draft = await generateChaserEmail(invoice.id, invoice.escalation_stage);
    setChaserDraft(draft);
  };

  const handleChangeStage = async (stage: 1 | 2 | 3) => {
    const draft = await generateChaserEmail(selectedInvoice.id, stage);
    setChaserDraft(draft);
  };

  const handleRunChaserCycle = () => {
    alert('Chaser cycle completed: 2 overdue invoices updated with automated reminder drafts.');
  };

  const handleNewInvoice = () => {
    const newNum = `INV-2026-00${invoices.length + 45}`;
    const newInv: Invoice = {
      id: `INV-00${invoices.length + 5}`,
      invoice_number: newNum,
      client_name: 'Acme Enterprise Solutions',
      client_email: 'finance@acme.com',
      issue_date: '2026-08-16',
      due_date: '2026-09-15',
      amount: 12500.00,
      status: 'draft',
      days_overdue: 0,
      escalation_stage: 1,
      last_chased_at: null,
      items: [
        { description: 'Full-Stack Rust & React 19 Enterprise Architecture', hours_or_qty: 50, rate: 250, amount: 12500 }
      ]
    };
    setInvoices((prev) => [newInv, ...prev]);
    setSelectedInvoiceId(newInv.id);
  };

  const totalOutstanding = invoices
    .filter((i) => i.status !== 'paid')
    .reduce((sum, curr) => sum + curr.amount, 0);

  const totalOverdue = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, curr) => sum + curr.amount, 0);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#080b0e] text-[#f8fafc] overflow-hidden select-none">
      {/* Top Cashflow & AR Health Bar */}
      <TopHealthBar
        totalOutstanding={totalOutstanding}
        totalOverdue={totalOverdue}
        totalCollected={68200.00}
        avgDSO={24}
        onNewInvoice={handleNewInvoice}
        onRunChaserCycle={handleRunChaserCycle}
        onOpenAISettings={() => setIsAISettingsOpen(true)}
      />

      {/* Tri-Zone Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left AR Escalation Sidebar */}
        <LeftEscalationSidebar
          invoices={invoices}
          selectedInvoiceId={selectedInvoiceId}
          onSelectInvoice={handleSelectInvoice}
        />

        {/* Center Vector PDF Invoice Canvas */}
        <CenterInvoicePreview
          invoice={selectedInvoice}
          onSendInvoice={(id) => alert(`Invoice ${id} dispatched via SendGrid!`)}
        />

        {/* Right AI Overdue Chaser Studio */}
        <RightChaserDrawer
          invoice={selectedInvoice}
          chaserDraft={chaserDraft}
          onUpdateDraftBody={(body) => setChaserDraft((prev) => ({ ...prev, body }))}
          onChangeStage={handleChangeStage}
          onDispatchChaser={() => alert(`Chaser email for ${selectedInvoice.invoice_number} sent to ${selectedInvoice.client_email}!`)}
        />
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={isAISettingsOpen}
        onClose={() => setIsAISettingsOpen(false)}
      />
    </div>
  );
}

export default App;
