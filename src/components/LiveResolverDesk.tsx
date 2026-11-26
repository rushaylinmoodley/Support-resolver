import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  FileText,
  UserCheck,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight,
  Database,
  ExternalLink,
} from 'lucide-react';
import { ChatMessage, PersistentMemory, AuditRecord, Customer } from '../types';

interface LiveResolverDeskProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  memory: PersistentMemory;
  pendingApprovals: AuditRecord[];
  onOpenApprovalModal: (record: AuditRecord) => void;
  activeCustomer?: Customer;
  onQuickScenario: (scenarioId: string, promptText: string) => void;
  onVerifyCustomerManually: (customerId: string, verified: boolean) => void;
}

export const LiveResolverDesk: React.FC<LiveResolverDeskProps> = ({
  chatHistory,
  onSendMessage,
  isLoading,
  memory,
  pendingApprovals,
  onOpenApprovalModal,
  activeCustomer,
  onQuickScenario,
  onVerifyCustomerManually,
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    onSendMessage(text);
  };

  const isVerified = memory.keyCaseFacts.verified || activeCustomer?.verifiedInSession;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-6rem)]">
      {/* Main Conversation Column (8 cols) */}
      <div className="lg:col-span-8 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        {/* Desk Header / Status Bar */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-semibold text-slate-200">
                Autonomous Resolver Active
              </span>
            </div>
            <span className="text-slate-600 text-xs">/</span>
            <span className="text-xs text-slate-400 font-mono">
              Model: Gemini Pro-Class
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {isVerified ? (
              <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px] font-mono">
                <CheckCircle className="w-3.5 h-3.5" />
                Customer Verified (POPIA Clear)
              </span>
            ) : (
              <span className="text-amber-400 font-medium flex items-center gap-1 text-[11px] font-mono">
                <AlertCircle className="w-3.5 h-3.5" />
                Identity Not Yet Verified
              </span>
            )}
          </div>
        </div>

        {/* Large Refund Human Approval Banner (if pending) */}
        {pendingApprovals.length > 0 && (
          <div className="bg-amber-950/30 border-b border-amber-800/60 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-amber-200">
                  Autonomy Guardrail: Large Refund Requiring Supervisor Approval
                </p>
                <p className="text-[11px] text-amber-300/80">
                  Order {pendingApprovals[0].orderId} for R{(pendingApprovals[0].amount || 0).toFixed(2)} exceeds R1,000 threshold.
                </p>
              </div>
            </div>
            <button
              onClick={() => onOpenApprovalModal(pendingApprovals[0])}
              className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shadow-sm"
            >
              Review & Action (1-Click)
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Message Meta Info (Unboxed text with · separators) */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1 px-1 font-mono">
                <span>
                  {msg.sender === 'user'
                    ? 'Client'
                    : msg.sender === 'agent'
                    ? 'H9loop Support Resolver'
                    : 'System Supervisor'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                {msg.activeSkill && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-400/80">{msg.activeSkill}</span>
                  </>
                )}
              </div>

              {/* Message Body */}
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-cyan-950/70 border border-cyan-800/80 text-cyan-100 shadow-sm'
                    : msg.sender === 'system'
                    ? 'bg-slate-950 border border-emerald-800/60 text-emerald-200'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200 shadow-sm'
                }`}
              >
                {/* Autonomy Alert Tag */}
                {msg.autonomyAlert && (
                  <div className="mb-2.5 p-2 rounded bg-amber-950/60 border border-amber-800/60 text-[11px] text-amber-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{msg.autonomyAlert}</span>
                  </div>
                )}

                {/* Markdown text representation */}
                <div className="whitespace-pre-wrap space-y-1.5 font-sans">
                  {msg.text}
                </div>

                {/* Render Tool Invocations if any */}
                {msg.toolInvocations && msg.toolInvocations.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider font-mono text-slate-400 flex items-center gap-1">
                      <Database className="w-3 h-3 text-cyan-400" />
                      <span>Local H9loop Tools Invoked ({msg.toolInvocations.length})</span>
                    </div>
                    {msg.toolInvocations.map((inv, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900/90 border border-slate-800 rounded p-2 text-[11px] font-mono text-slate-300 space-y-1"
                      >
                        <div className="flex items-center justify-between text-cyan-300 font-semibold">
                          <span>{inv.name}({JSON.stringify(inv.args)})</span>
                          <span className={inv.result.success ? 'text-emerald-400' : 'text-rose-400'}>
                            {inv.result.success ? 'Success' : 'Error'}
                          </span>
                        </div>
                        {inv.result.autonomyNotice && (
                          <div className="text-amber-300 text-[10px] bg-amber-950/40 p-1 rounded">
                            {inv.result.autonomyNotice}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Render Draft Notes Preview if present */}
                {msg.draftNotesPreview && (
                  <div className="mt-3 p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px]">
                    <div className="flex items-center gap-1 text-cyan-400 font-mono font-semibold mb-1">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Draft Escalation Case Note Preview (Drafted Before Acting):</span>
                    </div>
                    <pre className="text-slate-300 whitespace-pre-wrap font-mono text-[10px] leading-relaxed bg-slate-950 p-2 rounded">
                      {msg.draftNotesPreview}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1 font-mono">
                <span>H9loop Support Resolver</span>
                <span aria-hidden="true">·</span>
                <span>Evaluating request...</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
                <span>Checking persistent memory, skills & local database...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input & Quick Prompts */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80">
          {/* Quick Prompts Carousel */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 text-[11px] scrollbar-thin">
            <span className="text-slate-500 shrink-0 font-mono text-[10px]">
              Fast Scenarios:
            </span>
            <button
              onClick={() => onQuickScenario('scenario-large-refund', 'I would like to cancel and request a refund for Order ORD-9410 (R3,450.00) under customer CUST-8021.')}
              className="px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 whitespace-nowrap transition-colors"
            >
              Large Refund (R3,450)
            </button>
            <button
              onClick={() => onQuickScenario('scenario-duplicate-charge', 'I was charged twice R499 for my Cloud Pro subscription on October 5th. Customer ID CUST-4190.')}
              className="px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 whitespace-nowrap transition-colors"
            >
              Duplicate Charge Dispute
            </button>
            <button
              onClick={() => onQuickScenario('scenario-account-recovery', 'I lost my phone and am completely locked out of my 2FA account. Customer ID CUST-6318.')}
              className="px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 whitespace-nowrap transition-colors"
            >
              2FA Lockout Recovery
            </button>
            <button
              onClick={() => onQuickScenario('scenario-popia-deletion', 'Under POPIA Section 24, I request full deletion and erasure of my personal data for CUST-9104.')}
              className="px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 whitespace-nowrap transition-colors"
            >
              POPIA Erasure Request
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type customer message or inquiry (e.g. 'I need a refund for ORD-9410')..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-sans"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Case Context & Memory Column (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto">
        {/* Customer Context Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Client Profile & Verification</span>
            </h4>
            {activeCustomer && (
              <span className="text-[10px] font-mono text-cyan-300">
                {activeCustomer.id}
              </span>
            )}
          </div>

          {activeCustomer ? (
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Name:</span>
                <span className="font-medium text-slate-200">{activeCustomer.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Company:</span>
                <span className="text-slate-300 truncate max-w-[180px]">{activeCustomer.company}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Tier:</span>
                <span className="font-mono text-cyan-300 text-[11px]">{activeCustomer.tier}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Payment:</span>
                <span className="font-mono text-slate-300">{activeCustomer.maskedPaymentMethod}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">POPIA Consent:</span>
                <span className="text-emerald-400 text-[11px] font-mono">Consented (Active)</span>
              </div>

              {/* Verification Toggle */}
              <div className="pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Session Verification:</span>
                  <button
                    onClick={() => onVerifyCustomerManually(activeCustomer.id, !activeCustomer.verifiedInSession)}
                    className={`px-2 py-1 text-[10px] font-mono font-semibold rounded border transition-colors ${
                      activeCustomer.verifiedInSession
                        ? 'bg-emerald-950/70 border-emerald-800 text-emerald-300 hover:bg-emerald-900'
                        : 'bg-amber-950/70 border-amber-800 text-amber-300 hover:bg-amber-900'
                    }`}
                  >
                    {activeCustomer.verifiedInSession ? 'Verified (Click to Revoke)' : 'Unverified (Click to Verify)'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Challenge: {activeCustomer.securityQuestions.question}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-3 text-xs text-slate-500 italic">
              No customer loaded in active turn. Select a test scenario or provide Customer ID in chat.
            </div>
          )}
        </div>

        {/* Persistent Memory: Key Case Facts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex-1 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Persistent Memory: Key Facts</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-400">
              {memory.policyVersion}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs flex-1">
            <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Current Intent:</span>
              <span className="font-mono text-cyan-300 uppercase text-[11px]">
                {memory.keyCaseFacts.intent || 'Analyzing...'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Risk Assessment:</span>
              <span className={`font-mono text-[11px] font-semibold ${
                memory.keyCaseFacts.riskScore === 'HIGH'
                  ? 'text-rose-400'
                  : memory.keyCaseFacts.riskScore === 'MEDIUM'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}>
                {memory.keyCaseFacts.riskScore}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Active Skill:</span>
              <span className="font-mono text-slate-300 text-[11px] truncate max-w-[170px]">
                {memory.keyCaseFacts.activeSkill || 'skill-refund-eligibility.md'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Orders Inspected:</span>
              <span className="font-mono text-slate-300 text-[11px]">
                {memory.keyCaseFacts.lookedUpOrders.length > 0
                  ? memory.keyCaseFacts.lookedUpOrders.join(', ')
                  : 'None'}
              </span>
            </div>

            {/* Autonomy Rules Reminder */}
            <div className="mt-4 p-3 bg-slate-950 border border-slate-800/80 rounded-lg space-y-1.5">
              <div className="text-[10px] uppercase font-mono tracking-wider text-cyan-400 font-semibold">
                Autonomy Guardrails In Effect
              </div>
              <ul className="text-[11px] text-slate-400 space-y-1">
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span><strong>Schedule:</strong> None (on-demand live chat)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span><strong>Draft Before Escalation:</strong> Mandatory</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span><strong>Large Refund Gate:</strong> &gt; R1,000 requires human</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span><strong>Audit Surfacing:</strong> 100% logged for review</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
