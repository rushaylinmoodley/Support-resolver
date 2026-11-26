/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { TopNavigation } from './components/TopNavigation';
import { LiveResolverDesk } from './components/LiveResolverDesk';
import { ReviewAuditDesk } from './components/ReviewAuditDesk';
import { ClientDatabaseExplorer } from './components/ClientDatabaseExplorer';
import { PolicySkillsCenter } from './components/PolicySkillsCenter';
import { HumanApprovalModal } from './components/HumanApprovalModal';
import { TestScenariosModal } from './components/TestScenariosModal';
import { Customer, Order, AuditRecord, PersistentMemory, ChatMessage } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'resolver' | 'audit' | 'database' | 'skills'>('resolver');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [auditLog, setAuditLog] = useState<AuditRecord[]>([]);
  const [skills, setSkills] = useState<Record<string, string>>({});
  const [memory, setMemory] = useState<PersistentMemory | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Modals
  const [approvalModalRecord, setApprovalModalRecord] = useState<AuditRecord | null>(null);
  const [isScenariosOpen, setIsScenariosOpen] = useState<boolean>(false);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      const [chatRes, dbRes, memRes, skillsRes] = await Promise.all([
        fetch('/api/chat/history').then((r) => r.json()),
        fetch('/api/database').then((r) => r.json()),
        fetch('/api/memory').then((r) => r.json()),
        fetch('/api/skills').then((r) => r.json()),
      ]);

      if (chatRes.history) setChatHistory(chatRes.history);
      if (dbRes.customers) setCustomers(dbRes.customers);
      if (dbRes.orders) setOrders(dbRes.orders);
      if (dbRes.auditLog) setAuditLog(dbRes.auditLog);
      if (memRes) setMemory(memRes);
      if (skillsRes) setSkills(skillsRes);
    } catch (err) {
      console.error('Failed to load application data:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle sending a message in chat
  const handleSendMessage = async (text: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (data.history) setChatHistory(data.history);
      if (data.memory) setMemory(data.memory);
      if (data.auditLog) setAuditLog(data.auditLog);

      // Refresh DB data
      const dbRes = await fetch('/api/database').then((r) => r.json());
      if (dbRes.customers) setCustomers(dbRes.customers);
      if (dbRes.orders) setOrders(dbRes.orders);
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset session
  const handleReset = async () => {
    if (!window.confirm('Reset all session facts, chat history, and database to default?')) return;
    try {
      const res = await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.history) setChatHistory(data.history);
      if (data.memory) setMemory(data.memory);
      await fetchData();
      setActiveTab('resolver');
    } catch (err) {
      console.error('Failed to reset:', err);
    }
  };

  // Quick Scenario launcher
  const handleSelectScenario = async (scenarioId: string, promptText: string) => {
    setIsLoading(true);
    try {
      // First load scenario into DB and memory
      const resetRes = await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId }),
      });
      const resetData = await resetRes.json();
      if (resetData.history) setChatHistory(resetData.history);
      if (resetData.memory) setMemory(resetData.memory);

      // Now send the scenario prompt
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: promptText }),
      });
      const chatData = await chatRes.json();
      if (chatData.history) setChatHistory(chatData.history);
      if (chatData.memory) setMemory(chatData.memory);
      if (chatData.auditLog) setAuditLog(chatData.auditLog);

      await fetchData();
      setActiveTab('resolver');
    } catch (err) {
      console.error('Failed to run scenario:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign off record in Audit Desk
  const handleSignOffRecord = async (auditId: string) => {
    try {
      const res = await fetch('/api/sign-off-escalation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auditId }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error('Sign off failed:', err);
    }
  };

  // Manual customer verify toggle
  const handleVerifyCustomerManually = async (customerId: string, verified: boolean) => {
    try {
      const res = await fetch('/api/verify-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId, verified }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error('Failed to toggle verification:', err);
    }
  };

  // Update memory
  const handleUpdateMemory = async (newMemory: Partial<PersistentMemory>) => {
    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMemory),
      });
      const data = await res.json();
      setMemory(data);
    } catch (err) {
      console.error('Failed to update memory:', err);
    }
  };

  // Calculate pending human approvals
  const pendingApprovals = auditLog.filter(
    (a) => a.humanApprovalStatus === 'PENDING_APPROVAL'
  );

  // Active customer in memory
  const activeCustomer = customers.find(
    (c) => c.id === memory?.keyCaseFacts?.customerId
  );

  if (!memory) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs font-mono">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></div>
          <span>Bootstrapping H9loop Support Resolver & local database...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* 3-Zone Top Navigation */}
      <TopNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingApprovalsCount={pendingApprovals.length}
        policyVersion={memory.policyVersion}
        onReset={handleReset}
        onOpenScenarios={() => setIsScenariosOpen(true)}
      />

      {/* Main Viewport Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'resolver' && (
          <LiveResolverDesk
            chatHistory={chatHistory}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            memory={memory}
            pendingApprovals={pendingApprovals}
            onOpenApprovalModal={(record) => setApprovalModalRecord(record)}
            activeCustomer={activeCustomer}
            onQuickScenario={handleSelectScenario}
            onVerifyCustomerManually={handleVerifyCustomerManually}
          />
        )}

        {activeTab === 'audit' && (
          <ReviewAuditDesk
            auditLog={auditLog}
            onOpenApprovalModal={(record) => setApprovalModalRecord(record)}
            onSignOffRecord={handleSignOffRecord}
          />
        )}

        {activeTab === 'database' && (
          <ClientDatabaseExplorer
            customers={customers}
            orders={orders}
            onRefresh={fetchData}
            onSelectCustomer={(customerId) => {
              handleVerifyCustomerManually(customerId, false);
              setActiveTab('resolver');
            }}
          />
        )}

        {activeTab === 'skills' && (
          <PolicySkillsCenter
            skills={skills}
            memory={memory}
            onUpdateMemory={handleUpdateMemory}
          />
        )}
      </main>

      {/* Human Supervisor Large Refund Approval Modal */}
      {approvalModalRecord && (
        <HumanApprovalModal
          record={approvalModalRecord}
          isOpen={Boolean(approvalModalRecord)}
          onClose={() => setApprovalModalRecord(null)}
          onActionComplete={fetchData}
        />
      )}

      {/* Test Scenarios Modal */}
      <TestScenariosModal
        isOpen={isScenariosOpen}
        onClose={() => setIsScenariosOpen(false)}
        onSelectScenario={handleSelectScenario}
      />
    </div>
  );
}
