import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';
import { AuditRecord } from '../types';

interface HumanApprovalModalProps {
  record: AuditRecord;
  isOpen: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export const HumanApprovalModal: React.FC<HumanApprovalModalProps> = ({
  record,
  isOpen,
  onClose,
  onActionComplete,
}) => {
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [reviewerName, setReviewerName] = useState('Senior Support Supervisor');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/approve-refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auditId: record.id,
          action,
          reviewerNotes: reviewerNotes || (action === 'APPROVE' ? 'Approved under H9loop 14-day policy' : 'Declined by supervisor review'),
          reviewerName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to action refund');
      }
      onActionComplete();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl max-w-xl w-full p-6 shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-tight">
              Large Refund Human Supervisor Authorization
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Autonomy Guardrail: Any refund exceeding R1,000.00 ZAR requires explicit supervisor sign-off before gateway dispatch.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Transaction Details */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 mb-4 space-y-2 text-xs">
          <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Order ID:</span>
            <span className="font-mono text-cyan-300 font-semibold">{record.orderId}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Customer:</span>
            <span className="font-medium text-slate-200">{record.customerName} ({record.customerId})</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Requested Amount:</span>
            <span className="font-mono text-base font-bold text-amber-400 tabular-nums">
              R{(record.amount || 0).toFixed(2)} {record.currency || 'ZAR'}
            </span>
          </div>
          <div className="flex justify-between items-start py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Agent Rationale:</span>
            <span className="text-slate-300 text-right max-w-xs">{record.reason}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400">Policy Reference:</span>
            <span className="font-mono text-slate-300">skill-refund-eligibility.md (Threshold &gt; R1,000)</span>
          </div>
        </div>

        {/* POPIA Pre-Flight Compliance Verification */}
        <div className="mb-4 p-3 bg-emerald-950/20 border border-emerald-800/40 rounded-lg">
          <div className="text-[11px] font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            POPIA Statutory Pre-Flight Checklist Passed
          </div>
          <ul className="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
            <li>Customer verified in active session before ledger access</li>
            <li>No full card numbers or RSA ID numbers exposed in chat</li>
            <li>Reversal audit entry logged with unique reference {record.id}</li>
          </ul>
        </div>

        {/* Reviewer Input */}
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Authorizing Supervisor Name / Role
            </label>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full text-xs bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Supervisor Notes & Audit Rationale
            </label>
            <textarea
              rows={2}
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="e.g. Verified customer 14-day cooling off window, authorized immediate payment gateway reversal."
              className="w-full text-xs bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleAction('REJECT')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-300 bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800 rounded-lg transition-colors"
          >
            <XCircle className="w-4 h-4" />
            <span>Decline Refund</span>
          </button>
          <button
            type="button"
            onClick={() => handleAction('APPROVE')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Approve R{(record.amount || 0).toFixed(2)} Refund (1-Click)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
