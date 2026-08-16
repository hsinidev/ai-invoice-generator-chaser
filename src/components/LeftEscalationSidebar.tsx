import React, { useState } from 'react';
import { 
  Inbox, 
  Clock, 
  Calendar 
} from 'lucide-react';
import { Invoice } from '../types/ipc';

interface LeftEscalationSidebarProps {
  invoices: Invoice[];
  selectedInvoiceId: string;
  onSelectInvoice: (invoice: Invoice) => void;
}

export const LeftEscalationSidebar: React.FC<LeftEscalationSidebarProps> = ({
  invoices,
  selectedInvoiceId,
  onSelectInvoice,
}) => {
  const [filter, setFilter] = useState<'all' | 'overdue' | 'sent' | 'paid'>('all');

  const filteredInvoices = invoices.filter((inv) => {
    if (filter === 'all') return true;
    return inv.status === filter;
  });

  return (
    <aside className="w-96 bg-[#10161c] border-r border-[#22313d] flex flex-col h-[calc(100vh-4rem-2.5rem)] select-none">
      {/* Header & Pipeline Filter */}
      <div className="p-3 border-b border-[#22313d] bg-[#080b0e] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-white uppercase font-mono tracking-wider">
            <Inbox className="w-3.5 h-3.5 text-[#10b981]" />
            <span>AR Escalation Ladder</span>
          </div>
          <span className="text-[10px] bg-[#18222a] text-[#14b8a6] border border-[#14b8a6]/40 px-1.5 py-0.5 rounded font-mono font-bold">
            {filteredInvoices.length} Invoices
          </span>
        </div>

        {/* Filter Pills */}
        <div className="grid grid-cols-4 gap-1 bg-[#10161c] p-1 rounded-lg border border-[#22313d] text-[11px] font-mono">
          {(['all', 'overdue', 'sent', 'paid'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`py-1 text-center rounded capitalize transition font-bold ${
                filter === st
                  ? st === 'overdue'
                    ? 'bg-[#f43f5e] text-white'
                    : st === 'paid'
                    ? 'bg-[#10b981] text-[#080b0e]'
                    : 'bg-[#18222a] text-white border border-[#22313d]'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Invoice List Cards */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 text-xs">
        {filteredInvoices.map((inv) => {
          const isSelected = selectedInvoiceId === inv.id;

          return (
            <div
              key={inv.id}
              onClick={() => onSelectInvoice(inv)}
              className={`p-3 rounded-lg border cursor-pointer transition space-y-1.5 ${
                isSelected
                  ? 'bg-[#18222a] border-[#10b981] shadow-lg shadow-emerald-500/10'
                  : 'bg-[#080b0e] border-[#22313d] hover:border-[#10b981]/40'
              }`}
            >
              {/* Top Row: Invoice # and Escalation Stage */}
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-white font-bold">{inv.invoice_number}</span>

                {inv.status === 'overdue' ? (
                  <span className="bg-[#f43f5e]/20 text-[#f43f5e] border border-[#f43f5e]/40 px-1.5 py-0.5 rounded font-bold uppercase">
                    Stage {inv.escalation_stage}: {inv.escalation_stage === 1 ? 'Reminder' : inv.escalation_stage === 2 ? 'Firm Follow-up' : 'Demand'}
                  </span>
                ) : (
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                      inv.status === 'paid'
                        ? 'bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/40'
                        : 'bg-[#14b8a6]/20 text-[#14b8a6] border border-[#14b8a6]/40'
                    }`}
                  >
                    {inv.status}
                  </span>
                )}
              </div>

              {/* Client Name & Amount */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[190px]">
                  {inv.client_name}
                </span>
                <span className="font-mono text-xs font-bold text-[#10b981]">
                  ${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* Due Date & Last Chased */}
              <div className="flex items-center justify-between text-[10px] text-[#94a3b8] font-mono pt-1 border-t border-[#22313d]/60">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-[#94a3b8]" />
                  <span>Due: {inv.due_date}</span>
                </span>

                {inv.days_overdue > 0 && (
                  <span className="flex items-center space-x-0.5 text-[#f43f5e] font-bold">
                    <Clock className="w-3 h-3 text-[#f43f5e]" />
                    <span>+{inv.days_overdue}d late</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
