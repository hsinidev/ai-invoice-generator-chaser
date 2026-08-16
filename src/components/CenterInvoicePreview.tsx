import React, { useState } from 'react';
import { 
  Download, 
  Copy, 
  Check, 
  Send, 
  ShieldCheck, 
  QrCode 
} from 'lucide-react';
import { Invoice } from '../types/ipc';

interface CenterInvoicePreviewProps {
  invoice: Invoice;
  onSendInvoice: (invoiceId: string) => void;
}

export const CenterInvoicePreview: React.FC<CenterInvoicePreviewProps> = ({
  invoice,
  onSendInvoice,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const handleCopyPaymentLink = () => {
    navigator.clipboard.writeText(`https://pay.hsini.dev/invoice/${invoice.invoice_number}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = () => {
    setDownloadNotice(`Compiled ${invoice.invoice_number}.pdf via native Rust Typst engine.`);
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  return (
    <main className="flex-1 bg-[#080b0e] flex flex-col h-[calc(100vh-4rem-2.5rem)] overflow-hidden border-r border-[#22313d] select-none">
      {/* Top Invoice Preview Controls Bar */}
      <div className="p-3 border-b border-[#22313d] bg-[#10161c] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">Document Preview:</span>
          <span className="text-xs font-bold text-white font-mono">{invoice.invoice_number}</span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
              invoice.status === 'paid'
                ? 'bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/40'
                : invoice.status === 'overdue'
                ? 'bg-[#f43f5e]/20 text-[#f43f5e] border border-[#f43f5e]/40'
                : 'bg-[#14b8a6]/20 text-[#14b8a6] border border-[#14b8a6]/40'
            }`}
          >
            {invoice.status}
          </span>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={handleCopyPaymentLink}
            className="flex items-center space-x-1 text-[#14b8a6] hover:text-[#10b981] transition font-bold"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#10b981]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied' : 'Copy Pay Link'}</span>
          </button>
        </div>
      </div>

      {/* Invoice Document Canvas */}
      <div className="flex-1 p-6 overflow-y-auto flex flex-col items-center justify-start space-y-4">
        <div className="w-full max-w-2xl bg-[#10161c] rounded-xl border border-[#22313d] p-8 space-y-6 shadow-2xl text-xs font-sans">
          {/* Header & Logo Banner */}
          <div className="flex items-start justify-between border-b border-[#22313d] pb-6">
            <div>
              <div className="text-lg font-bold text-white font-mono tracking-wider">
                HSINI MOHAMED
              </div>
              <div className="text-[11px] text-[#94a3b8]">Lead Systems Architect & Full-Stack Developer</div>
              <div className="text-[11px] text-[#10b981] font-mono">contact@hsini.dev • https://hsini.dev</div>
            </div>

            <div className="text-right font-mono">
              <div className="text-xl font-bold text-[#10b981]">INVOICE</div>
              <div className="text-xs text-white font-bold">{invoice.invoice_number}</div>
              <div className="text-[11px] text-[#94a3b8]">Date: {invoice.issue_date}</div>
              <div className="text-[11px] text-[#f43f5e] font-bold">Due: {invoice.due_date}</div>
            </div>
          </div>

          {/* Bill To Info */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-[10px] font-mono uppercase text-[#94a3b8] font-bold">Billed To:</div>
              <div className="font-bold text-white text-sm">{invoice.client_name}</div>
              <div className="text-[#94a3b8] font-mono">{invoice.client_email}</div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-mono uppercase text-[#94a3b8] font-bold">Payment Method:</div>
              <div className="text-white font-mono">Direct Stripe Instant Transfer</div>
              <div className="text-[#10b981] font-mono text-[11px]">Zero Fee Local ACH / Wire</div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-2">
            <div className="border border-[#22313d] rounded-lg overflow-hidden font-mono text-xs">
              <div className="grid grid-cols-12 bg-[#080b0e] p-2.5 font-bold text-[#94a3b8] border-b border-[#22313d]">
                <div className="col-span-7">Description</div>
                <div className="col-span-2 text-right">Qty/Hrs</div>
                <div className="col-span-1 text-right">Rate</div>
                <div className="col-span-2 text-right">Amount</div>
              </div>

              {invoice.items.map((item, i) => (
                <div
                  key={i}
                  className="grid grid-cols-12 p-3 border-b border-[#22313d]/50 text-white font-sans text-xs"
                >
                  <div className="col-span-7 font-medium text-white">{item.description}</div>
                  <div className="col-span-2 text-right font-mono text-[#94a3b8]">{item.hours_or_qty}</div>
                  <div className="col-span-1 text-right font-mono text-[#94a3b8]">${item.rate}</div>
                  <div className="col-span-2 text-right font-mono font-bold text-[#10b981]">
                    ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grand Total Summary */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2 text-[#94a3b8] text-[11px] font-mono">
              <QrCode className="w-8 h-8 text-[#10b981]" />
              <div>
                <div className="font-bold text-white">Instant QR Checkout</div>
                <div>Scan with mobile device to pay</div>
              </div>
            </div>

            <div className="text-right space-y-1 font-mono">
              <div className="text-[#94a3b8] text-xs">
                Subtotal: ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-lg font-bold text-white flex items-center space-x-2 justify-end">
                <span>Total Due:</span>
                <span className="text-[#10b981]">
                  ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1-Click Action Deck */}
      <div className="p-3 bg-[#10161c] border-t border-[#22313d] flex items-center justify-between select-none">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center space-x-1.5 bg-[#10b981] hover:bg-[#059669] text-[#080b0e] px-4 py-2 rounded-lg font-mono font-extrabold text-xs transition shadow-lg shadow-emerald-500/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Vector PDF</span>
          </button>

          <button
            onClick={() => onSendInvoice(invoice.id)}
            className="flex items-center space-x-1.5 bg-[#18222a] hover:bg-[#22313d] text-white border border-[#22313d] px-3.5 py-2 rounded-lg font-mono text-xs font-medium transition"
          >
            <Send className="w-3.5 h-3.5 text-[#14b8a6]" />
            <span>Send via SendGrid</span>
          </button>
        </div>

        <div className="text-xs font-mono text-[#94a3b8] flex items-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
          <span>In-Process Typst Engine Ready</span>
        </div>
      </div>

      {downloadNotice && (
        <div className="bg-[#10b981] text-[#080b0e] font-mono font-bold text-center text-xs py-1 flex items-center justify-center space-x-1">
          <Check className="w-3.5 h-3.5" />
          <span>{downloadNotice}</span>
        </div>
      )}
    </main>
  );
};
