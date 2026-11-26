import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
  FileText,
  User,
  CheckSquare,
  Search,
  Download,
} from 'lucide-react';
import { AuditRecord } from '../types';

interface ReviewAuditDeskProps {
  auditLog: AuditRecord[];
  onOpenApprovalModal: (record: AuditRecord) => void;
  onSignOffRecord: (auditId: string) => Promise<void>;
}

export const ReviewAuditDesk: React.FC<ReviewAuditDeskProps> = ({
  auditLog,
  onOpenApprovalModal,
  onSignOffRecord,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'REFUND' | 'ESCALATION'>('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredRecords = auditLog.filter((record) => {
    if (filter === 'PENDING' && record.humanApprovalStatus !== 'PENDING_APPROVAL') return false;
    if (filter === 'REFUND' && record.type !== 'REFUND') return false;
    if (filter === 'ESCALATION' && record.type !== 'ESCALATION') return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        record.id.toLowerCase().includes(q) ||
        record.customerName.toLowerCase().includes(q) ||
        record.customerId.toLowerCase().includes(q) ||
        (record.orderId && record.orderId.toLowerCase().includes(q)) ||
        record.reason.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const exportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLog, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `h9loop_audit_report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Audit Charter */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>Supervisor Review Desk & Regulatory Audit Trail</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Autonomy Rule: Every refund and every escalation is surfaced here for continuous human review, POPIA accountability, and supervisor sign-off.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportJson}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors font-mono"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audit Ledger</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Segmented Filter Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'ALL'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Logs ({auditLog.length})
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'PENDING'
                ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending Approval ({auditLog.filter((a) => a.humanApprovalStatus === 'PENDING_APPROVAL').length})
          </button>
          <button
            onClick={() => setFilter('REFUND')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'REFUND'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Refunds ({auditLog.filter((a) => a.type === 'REFUND').length})
          </button>
          <button
            onClick={() => setFilter('ESCALATION')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'ESCALATION'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Escalations ({auditLog.filter((a) => a.type === 'ESCALATION').length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by Order, Customer, or ID..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Main Audit Records Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Audit ID / Timestamp</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Subject / Details</th>
                <th className="py-3 px-4 text-right">Value (ZAR)</th>
                <th className="py-3 px-4">POPIA & Status</th>
                <th className="py-3 px-4 text-right">Supervisor Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500 italic">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => {
                  const isExpanded = expandedId === record.id;
                  return (
                    <React.Fragment key={record.id}>
                      <tr className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono text-[11px]">
                          <div className="text-cyan-300 font-semibold">{record.id}</div>
                          <div className="text-slate-500 text-[10px] tabular-nums">
                            {new Date(record.timestamp).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                            record.type === 'REFUND'
                              ? 'bg-cyan-950 border border-cyan-800 text-cyan-300'
                              : 'bg-purple-950 border border-purple-800 text-purple-300'
                          }`}>
                            {record.type}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-200">{record.customerName}</div>
                          <div className="text-slate-500 font-mono text-[10px]">{record.customerId}</div>
                        </td>

                        <td className="py-3 px-4 max-w-xs">
                          <div className="truncate text-slate-200" title={record.reason}>
                            {record.reason}
                          </div>
                          {record.queue && (
                            <div className="text-slate-400 font-mono text-[10px] mt-0.5">
                              Queue: {record.queue} · Urgency: {record.urgency}
                            </div>
                          )}
                          {record.orderId && (
                            <div className="text-slate-400 font-mono text-[10px] mt-0.5">
                              Order: {record.orderId}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-medium tabular-nums">
                          {record.amount !== undefined ? (
                            <span className={record.amount > 1000 ? 'text-amber-400 font-semibold' : 'text-slate-200'}>
                              R{record.amount.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              POPIA Compliant
                            </span>
                            <span className={`text-[10px] font-mono ${
                              record.humanApprovalStatus === 'PENDING_APPROVAL'
                                ? 'text-amber-400 font-semibold'
                                : record.humanApprovalStatus === 'APPROVED_BY_HUMAN'
                                ? 'text-emerald-400'
                                : record.humanApprovalStatus === 'REJECTED_BY_HUMAN'
                                ? 'text-rose-400'
                                : 'text-slate-400'
                            }`}>
                              {record.humanApprovalStatus.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {record.humanApprovalStatus === 'PENDING_APPROVAL' ? (
                              <button
                                onClick={() => onOpenApprovalModal(record)}
                                className="px-2.5 py-1 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded transition-colors whitespace-nowrap"
                              >
                                Review & Action
                              </button>
                            ) : !record.signedOff ? (
                              <button
                                onClick={() => onSignOffRecord(record.id)}
                                className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors whitespace-nowrap flex items-center gap-1"
                              >
                                <CheckSquare className="w-3 h-3" />
                                <span>Sign Off</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-emerald-400 font-mono">
                                Signed Off
                              </span>
                            )}

                            <button
                              onClick={() => setExpandedId(isExpanded ? null : record.id)}
                              className="p-1 text-slate-400 hover:text-slate-200 transition-colors"
                              title="Toggle details"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Details Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-950/70 border-b border-slate-800">
                          <td colSpan={7} className="p-4 text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5 bg-slate-900 border border-slate-800 p-3 rounded-lg">
                                <h5 className="font-semibold text-cyan-400 font-mono text-[11px]">
                                  Audit & Compliance Metadata
                                </h5>
                                <div className="text-slate-300 text-[11px] space-y-1">
                                  <div><strong>Policy Enforced:</strong> {record.policyVersion}</div>
                                  <div><strong>POPIA Notes:</strong> {record.popiaNotes}</div>
                                  {record.approvedBy && (
                                    <div><strong>Authorized By:</strong> {record.approvedBy}</div>
                                  )}
                                  {record.signedOffAt && (
                                    <div><strong>Sign-Off Timestamp:</strong> {new Date(record.signedOffAt).toLocaleString()}</div>
                                  )}
                                </div>
                              </div>

                              {record.draftCaseNotes ? (
                                <div className="space-y-1.5 bg-slate-900 border border-slate-800 p-3 rounded-lg">
                                  <h5 className="font-semibold text-purple-400 font-mono text-[11px]">
                                    Draft Escalation Case Notes
                                  </h5>
                                  <pre className="text-slate-300 text-[10px] font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                                    {record.draftCaseNotes}
                                  </pre>
                                </div>
                              ) : (
                                <div className="space-y-1.5 bg-slate-900 border border-slate-800 p-3 rounded-lg">
                                  <h5 className="font-semibold text-cyan-400 font-mono text-[11px]">
                                    Autonomous Action Rationale
                                  </h5>
                                  <p className="text-slate-300 text-[11px]">
                                    Processed under H9loop automated first-contact resolution rules. Payout verified against remaining order balance.
                                  </p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
