import React, { useState } from 'react';
import { BookOpen, Brain, Shield, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PersistentMemory } from '../types';

interface PolicySkillsCenterProps {
  skills: Record<string, string>;
  memory: PersistentMemory;
  onUpdateMemory: (newMemory: Partial<PersistentMemory>) => Promise<void>;
}

export const PolicySkillsCenter: React.FC<PolicySkillsCenterProps> = ({
  skills,
  memory,
  onUpdateMemory,
}) => {
  const skillKeys = [
    'skill-refund-eligibility.md',
    'skill-billing-dispute.md',
    'skill-account-recovery.md',
    'skill-popia-handling.md',
  ];

  const [activeSkillKey, setActiveSkillKey] = useState<string>(skillKeys[0]);
  const [activeView, setActiveView] = useState<'skills' | 'memory'>('skills');

  // Policy version editing
  const [editPolicyVersion, setEditPolicyVersion] = useState(memory.policyVersion);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSavePolicy = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onUpdateMemory({ policyVersion: editPolicyVersion });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <span>Agent Governance: Skills & Persistent Memory</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Official operational skills, escalation queues, POPIA compliance directives, and tone guides loaded into H9loop Support Resolver.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
          <button
            onClick={() => setActiveView('skills')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeView === 'skills'
                ? 'bg-slate-800 text-cyan-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            4 Core Skills
          </button>
          <button
            onClick={() => setActiveView('memory')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeView === 'memory'
                ? 'bg-slate-800 text-cyan-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Persistent Memory
          </button>
        </div>
      </div>

      {activeView === 'skills' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Skill Selector Sidebar (4 cols) */}
          <div className="md:col-span-4 space-y-2">
            {skillKeys.map((key) => {
              const isSelected = activeSkillKey === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveSkillKey(key)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500/80 shadow-md text-white'
                      : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="font-mono text-cyan-400 font-semibold mb-1 truncate">
                    {key}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-normal">
                    {key.includes('refund') && 'Refund rules, 14-day window, compute packs, large refund R1,000 human approval threshold.'}
                    {key.includes('dispute') && 'Duplicate charge reconciliation, PayFast & EFT traces, SARS 15% VAT invoices.'}
                    {key.includes('recovery') && 'Zero-trust verification, lost 2FA/authenticator recovery, account lockouts.'}
                    {key.includes('popia') && 'Protection of Personal Information Act (POPIA Act 4 of 2013), Section 23/24 handling.'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Skill Content Viewer (8 cols) */}
          <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <span className="font-mono text-xs font-semibold text-cyan-300">
                {activeSkillKey}
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Markdown Knowledge Artifact
              </span>
            </div>

            <div className="prose prose-invert prose-xs max-w-none max-h-[600px] overflow-y-auto pr-2 text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
              {skills[activeSkillKey] || 'Loading skill content...'}
            </div>
          </div>
        </div>
      ) : (
        /* Persistent Memory Inspector */
        <div className="space-y-6">
          {/* Policy Version & Autonomy Rules */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span>Policy Version Tracking</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tracks the active policy version across all support conversations.
                </p>
              </div>

              {saveSuccess && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Policy Saved
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                value={editPolicyVersion}
                onChange={(e) => setEditPolicyVersion(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 w-72"
              />
              <button
                onClick={handleSavePolicy}
                disabled={isSaving}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
              >
                {isSaving ? 'Updating...' : 'Update Policy'}
              </button>
            </div>
          </div>

          {/* Escalation Queues */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Escalation Queues & Target SLAs</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memory.escalationQueues.map((queue) => (
                <div
                  key={queue.id}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{queue.name}</span>
                    <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
                      SLA: {queue.slaHours}h
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    {queue.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tone Guide & Global Instructions */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-400" />
              <span>Tone Guide & Global Instructions</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
                <span className="font-semibold text-emerald-400 font-mono text-[11px]">
                  Core Tone Principles:
                </span>
                <ul className="text-slate-300 space-y-1.5 list-disc list-inside text-[11px]">
                  {memory.toneGuide.principles.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
                <span className="font-semibold text-rose-400 font-mono text-[11px]">
                  Prohibited Expressions & Hallucinations:
                </span>
                <ul className="text-slate-300 space-y-1.5 list-disc list-inside text-[11px]">
                  {memory.toneGuide.prohibitedPhrases.map((p, i) => (
                    <li key={i} className="text-rose-300/80">"{p}"</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
