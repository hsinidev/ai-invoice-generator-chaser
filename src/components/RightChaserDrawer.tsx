import React, { useState } from 'react';
import { 
  Send, 
  Copy, 
  Check, 
  Sparkles, 
  MessageSquare, 
  Download, 
  CheckCircle2 
} from 'lucide-react';
import { Invoice, ChaserDraft } from '../types/ipc';

interface RightChaserDrawerProps {
  invoice: Invoice;
  chaserDraft: ChaserDraft;
  onUpdateDraftBody: (body: string) => void;
  onChangeStage: (stage: 1 | 2 | 3) => void;
  onDispatchChaser: () => void;
}

export const RightChaserDrawer: React.FC<RightChaserDrawerProps> = ({
  invoice,
  chaserDraft,
  onUpdateDraftBody,
  onChangeStage,
  onDispatchChaser,
}) => {
  const [copied, setCopied] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(chaserDraft.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportFile = (format: 'csv' | 'json') => {
    let content = '';
    let mimeType = 'text/plain';
    const filename = `invoices_export_${Date.now()}.${format}`;

    if (format === 'csv') {
      content = `Invoice Number,Client,Amount,Due Date,Status\n${invoice.invoice_number},"${invoice.client_name}",${invoice.amount},${invoice.due_date},${invoice.status}`;
      mimeType = 'text/csv';
    } else {
      content = JSON.stringify(invoice, null, 2);
      mimeType = 'application/json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    setExportNotice(`Exported ${filename}`);
    setTimeout(() => setExportNotice(null), 3000);
  };

  return (
    <aside className="w-80 bg-[#10161c] border-l border-[#22313d] flex flex-col h-[calc(100vh-4rem-2.5rem)] p-4 space-y-4 overflow-y-auto select-none">
      {/* Header */}
      <div className="flex items-center space-x-2 pb-3 border-b border-[#22313d]">
        <Sparkles className="w-4 h-4 text-[#10b981]" />
        <h2 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
          AI Overdue Chaser Studio
        </h2>
      </div>

      {/* Escalation Stage Selector */}
      <div className="space-y-2">
        <label className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">
          Escalation Strategy & Tone:
        </label>
        <div className="grid grid-cols-3 gap-1 bg-[#080b0e] p-1 rounded-lg border border-[#22313d] text-xs font-mono">
          {([1, 2, 3] as const).map((st) => (
            <button
              key={st}
              onClick={() => onChangeStage(st)}
              className={`py-1.5 rounded text-center transition text-[11px] font-bold ${
                chaserDraft.stage === st
                  ? st === 1
                    ? 'bg-[#14b8a6] text-[#080b0e]'
                    : st === 2
                    ? 'bg-[#f59e0b] text-[#080b0e]'
                    : 'bg-[#f43f5e] text-white'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              Stage {st}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-[#94a3b8] font-mono">
          {chaserDraft.stage === 1 && '🟢 Friendly Nudge (3 days before / 1-7d overdue)'}
          {chaserDraft.stage === 2 && '🟡 Firm Follow-Up (8-21d overdue with Stripe link)'}
          {chaserDraft.stage === 3 && '🔴 Final Demand (30+d overdue with 5% Late Fee)'}
        </div>
      </div>

      {/* Draft Subject & Message Body */}
      <div className="flex-1 space-y-2 flex flex-col">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">Subject Line</label>
          <div className="bg-[#080b0e] p-2 rounded-lg border border-[#22313d] text-xs text-white font-mono truncate">
            {chaserDraft.subject}
          </div>
        </div>

        <div className="space-y-1 flex-1 flex flex-col">
          <label className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">Message Content</label>
          <textarea
            value={chaserDraft.body}
            onChange={(e) => onUpdateDraftBody(e.target.value)}
            className="flex-1 min-h-[140px] bg-[#080b0e] border border-[#22313d] rounded-lg p-2.5 text-xs text-white font-mono leading-relaxed resize-none focus:outline-none focus:border-[#10b981]"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <button
          onClick={onDispatchChaser}
          className="w-full bg-[#10b981] hover:bg-[#059669] text-[#080b0e] font-extrabold py-2 rounded-lg font-mono text-xs transition flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-500/20"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Dispatch Reminder Email</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopy}
            className="bg-[#18222a] hover:bg-[#22313d] text-white border border-[#22313d] py-1.5 rounded-lg font-mono text-xs transition flex items-center justify-center space-x-1"
          >
            {copied ? <Check className="w-3 h-3 text-[#10b981]" /> : <Copy className="w-3 h-3 text-[#94a3b8]" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={() => alert(`WhatsApp reminder sent to ${invoice.client_name} with payment link.`)}
            className="bg-[#18222a] hover:bg-[#22313d] text-[#14b8a6] border border-[#14b8a6]/30 py-1.5 rounded-lg font-mono text-xs transition flex items-center justify-center space-x-1"
          >
            <MessageSquare className="w-3 h-3" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Exporters */}
      <div className="space-y-2 pt-2 border-t border-[#22313d]">
        <label className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">
          Accounts Exporters:
        </label>

        <div className="space-y-1.5">
          <button
            onClick={() => handleExportFile('csv')}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-[#080b0e] border border-[#22313d] hover:border-[#10b981] text-xs font-mono transition group"
          >
            <div className="flex items-center space-x-2">
              <Download className="w-3.5 h-3.5 text-[#10b981] group-hover:scale-110 transition" />
              <span className="text-white font-medium text-[11px]">Invoice Ledger CSV</span>
            </div>
            <span className="text-[9px] bg-[#18222a] text-[#10b981] px-1 py-0.5 rounded border border-[#10b981]/30">.csv</span>
          </button>

          <button
            onClick={() => handleExportFile('json')}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-[#080b0e] border border-[#22313d] hover:border-[#10b981] text-xs font-mono transition group"
          >
            <div className="flex items-center space-x-2">
              <Download className="w-3.5 h-3.5 text-[#14b8a6] group-hover:scale-110 transition" />
              <span className="text-white font-medium text-[11px]">Invoices Backup JSON</span>
            </div>
            <span className="text-[9px] bg-[#18222a] text-[#14b8a6] px-1 py-0.5 rounded border border-[#14b8a6]/30">.json</span>
          </button>
        </div>

        {exportNotice && (
          <div className="text-[11px] text-[#10b981] font-mono flex items-center space-x-1 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>
    </aside>
  );
};
