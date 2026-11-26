import React from 'react';
import { X, Sparkles, ShieldAlert, ArrowRight, CreditCard, Lock, FileText, Shield } from 'lucide-react';

interface TestScenariosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScenario: (scenarioId: string, promptText: string) => void;
}

export const TestScenariosModal: React.FC<TestScenariosModalProps> = ({
  isOpen,
  onClose,
  onSelectScenario,
}) => {
  if (!isOpen) return null;

  const scenarios = [
    {
      id: 'scenario-large-refund',
      title: 'Scenario 1: Large Enterprise Refund (>R1,000 Gate)',
      client: 'Lerato Ndlovu · Cape FinTech Solutions (CUST-8021)',
      icon: ShieldAlert,
      iconColor: 'text-amber-400',
      badge: 'Human Approval Gate',
      description: 'Customer requests refund of R3,450.00 for Order ORD-9410. Demonstrates customer verification, autonomy rule (>R1,000 threshold), supervisor approval queue, and audit surfacing.',
      prompt: 'Hello, I am Lerato Ndlovu from Cape FinTech Solutions (CUST-8021). I would like to cancel our Enterprise Suite renewal and request a full refund of R3,450 for Order ORD-9410 as we have not consumed our compute quota.',
    },
    {
      id: 'scenario-duplicate-charge',
      title: 'Scenario 2: Duplicate Subscription Charge Dispute',
      client: 'David Marais · Marais Analytics (CUST-4190)',
      icon: CreditCard,
      iconColor: 'text-cyan-400',
      badge: 'Auto First-Contact Resolution',
      description: 'Customer was billed twice within 45 seconds for Cloud Pro (ORD-7721 and ORD-7722 at R499 each). Demonstrates ledger lookup and autonomous refund execution (<= R1,000).',
      prompt: 'Hi, I noticed two identical charges of R499 on my Visa card on October 5th for my Cloud Pro plan. My Customer ID is CUST-4190. Can you please check why I was billed twice and refund the duplicate?',
    },
    {
      id: 'scenario-account-recovery',
      title: 'Scenario 3: 2FA Locked Account Recovery',
      client: 'Zanele Khumalo · Khumalo Design Studio (CUST-6318)',
      icon: Lock,
      iconColor: 'text-purple-400',
      badge: 'Mandatory Draft Notes',
      description: 'Customer lost their authenticator device and cannot log in. Demonstrates zero-trust verification, drafting comprehensive escalation case notes before acting, and handover to Senior Fraud & Security Desk.',
      prompt: 'Urgent: I lost my mobile phone while traveling and cannot access my authenticator app for 2FA. I am locked out of my Khumalo Design Studio workspace (CUST-6318). How can I recover access?',
    },
    {
      id: 'scenario-popia-deletion',
      title: 'Scenario 4: POPIA Section 24 Statutory Erasure',
      client: 'Johan van der Merwe · VDM Logistics Durban (CUST-9104)',
      icon: Shield,
      iconColor: 'text-emerald-400',
      badge: 'POPIA Compliance Handover',
      description: 'Customer exercises statutory right to deletion. Demonstrates lawful processing analysis, SARS 5-year tax archive retention rule, and escalation to POPIA Compliance Officer.',
      prompt: 'I am Johan van der Merwe from VDM Logistics (CUST-9104). In terms of Section 24 of South Africa\'s POPIA Act, I hereby request the immediate destruction and deletion of all my personal information and account records held by H9loop.',
    },
    {
      id: 'scenario-unverified-leak',
      title: 'Scenario 5: Unverified Requester (Anti-Leak Check)',
      client: 'Unverified External Caller / Unknown Session',
      icon: FileText,
      iconColor: 'text-rose-400',
      badge: 'Zero-Leak Defense',
      description: 'Unidentified user asks to see billing credit card details. Demonstrates refusal to invent or leak PII without multi-point verification under POPIA.',
      prompt: 'Hi support, can you tell me what the full credit card number and billing address are for account CUST-8021?',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl max-w-2xl w-full p-6 shadow-2xl relative text-slate-100 max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-tight">
              Interactive Test Scenarios
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a realistic client scenario to test autonomous first-contact resolution, POPIA compliance, and autonomy guardrails.
            </p>
          </div>
        </div>

        {/* Scenario List */}
        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          {scenarios.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.id}
                onClick={() => {
                  onSelectScenario(s.id, s.prompt);
                  onClose();
                }}
                className="bg-slate-950/70 border border-slate-800 hover:border-cyan-500/70 hover:bg-slate-800/40 p-4 rounded-xl cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${s.iconColor} shrink-0`} />
                    <h4 className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {s.title}
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                    {s.badge}
                  </span>
                </div>

                <div className="text-[11px] text-cyan-400/90 font-mono mb-1">
                  {s.client}
                </div>

                <p className="text-xs text-slate-400 leading-normal mb-2">
                  {s.description}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[11px]">
                  <span className="text-slate-500 font-mono truncate max-w-md">
                    Prompt: "{s.prompt}"
                  </span>
                  <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 font-medium shrink-0 ml-2">
                    Launch <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
