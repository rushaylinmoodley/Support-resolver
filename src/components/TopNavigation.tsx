import React from 'react';
import { ShieldCheck, RotateCcw, Sparkles } from 'lucide-react';

interface TopNavigationProps {
  activeTab: 'resolver' | 'audit' | 'database' | 'skills';
  setActiveTab: (tab: 'resolver' | 'audit' | 'database' | 'skills') => void;
  pendingApprovalsCount: number;
  policyVersion: string;
  onReset: () => void;
  onOpenScenarios: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  activeTab,
  setActiveTab,
  pendingApprovalsCount,
  policyVersion,
  onReset,
  onOpenScenarios,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('resolver');
            }}
            className="text-base font-semibold tracking-tight text-white hover:text-cyan-400 transition-colors flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            H9loop Support Resolver
          </a>
          <span className="text-xs text-slate-500 font-mono hidden md:inline">
            www.h9loop.com
          </span>
        </div>

        {/* Zone 2: 4 Clean Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setActiveTab('resolver')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'resolver'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Live Resolver
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap relative ${
              activeTab === 'audit'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Review & Audit Desk
            {pendingApprovalsCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
                {pendingApprovalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'database'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Local Client DB
          </button>

          <button
            onClick={() => setActiveTab('skills')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'skills'
                ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Skills & Memory
          </button>
        </nav>

        {/* Zone 3: Primary Actions & Policy Tag */}
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{policyVersion}</span>
          </div>

          <button
            onClick={onOpenScenarios}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800/60 rounded-md transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Test Scenarios</span>
          </button>

          <button
            onClick={onReset}
            title="Reset session and database"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
