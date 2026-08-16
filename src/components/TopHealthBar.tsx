import React from 'react';
import { 
  FileText, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle2, 
  Settings, 
  Plus, 
  Zap 
} from 'lucide-react';

interface TopHealthBarProps {
  totalOutstanding: number;
  totalOverdue: number;
  totalCollected: number;
  avgDSO: number;
  onNewInvoice: () => void;
  onRunChaserCycle: () => void;
  onOpenAISettings: () => void;
}

export const TopHealthBar: React.FC<TopHealthBarProps> = ({
  totalOutstanding,
  totalOverdue,
  totalCollected,
  avgDSO,
  onNewInvoice,
  onRunChaserCycle,
  onOpenAISettings,
}) => {
  return (
    <header className="h-16 bg-[#10161c] border-b border-[#22313d] px-4 flex items-center justify-between select-none relative z-20">
      {/* Brand & Accounts Ledger Header */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-[#080b0e] border border-[#10b981] flex items-center justify-center shadow-lg shadow-emerald-500/10">
          <FileText className="w-5 h-5 text-[#10b981]" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-sm font-bold text-white tracking-wide uppercase font-mono">
              Emerald Ledger
            </h1>
            <span className="text-[10px] bg-[#18222a] text-[#10b981] border border-[#10b981]/40 px-1.5 py-0.5 rounded font-mono font-semibold">
              INV-21
            </span>
          </div>
          <p className="text-[11px] text-[#94a3b8] flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
            <span>AI Invoice Generator & Automated Overdue Chaser Daemon</span>
          </p>
        </div>
      </div>

      {/* Cashflow & Health Telemetry */}
      <div className="hidden lg:flex items-center space-x-5">
        {/* Outstanding AR */}
        <div className="flex items-center space-x-2.5 bg-[#080b0e] px-3 py-1.5 rounded-lg border border-[#22313d]">
          <DollarSign className="w-4 h-4 text-[#14b8a6]" />
          <div>
            <div className="text-[10px] text-[#94a3b8] uppercase font-mono font-bold">Outstanding AR</div>
            <div className="text-xs font-bold text-white font-mono">
              ${totalOutstanding.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Total Overdue */}
        <div className="flex items-center space-x-2.5 bg-[#080b0e] px-3 py-1.5 rounded-lg border border-[#22313d]">
          <AlertTriangle className="w-4 h-4 text-[#f43f5e]" />
          <div>
            <div className="text-[10px] text-[#94a3b8] uppercase font-mono font-bold">Overdue (Action Required)</div>
            <div className="text-xs font-bold text-[#f43f5e] font-mono">
              ${totalOverdue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Total Collected This Month */}
        <div className="flex items-center space-x-2.5 bg-[#080b0e] px-3 py-1.5 rounded-lg border border-[#22313d]">
          <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
          <div>
            <div className="text-[10px] text-[#94a3b8] uppercase font-mono font-bold">Collected (Aug)</div>
            <div className="text-xs font-bold text-[#10b981] font-mono">
              ${totalCollected.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({avgDSO}d DSO)
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-2.5">
        <button
          onClick={onRunChaserCycle}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#18222a] hover:bg-[#22313d] text-[#14b8a6] border border-[#14b8a6]/40 transition"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Run Chaser Cycle</span>
        </button>

        <button
          onClick={onNewInvoice}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#10b981] hover:bg-[#059669] text-[#080b0e] font-extrabold shadow-lg shadow-emerald-500/20 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Invoice</span>
        </button>

        <button
          onClick={onOpenAISettings}
          className="p-1.5 bg-[#18222a] hover:bg-[#22313d] text-[#94a3b8] hover:text-white border border-[#22313d] rounded-lg transition shadow-sm"
          title="Configure AI Chaser Copywriter"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
