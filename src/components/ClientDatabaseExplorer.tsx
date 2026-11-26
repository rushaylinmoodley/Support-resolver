import React, { useState } from 'react';
import { Database, Search, UserCheck, CreditCard, ShoppingBag, Terminal, CheckCircle2 } from 'lucide-react';
import { Customer, Order } from '../types';

interface ClientDatabaseExplorerProps {
  customers: Customer[];
  orders: Order[];
  onRefresh: () => void;
  onSelectCustomer: (customerId: string) => void;
}

export const ClientDatabaseExplorer: React.FC<ClientDatabaseExplorerProps> = ({
  customers,
  orders,
  onRefresh,
  onSelectCustomer,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'customers' | 'orders' | 'tester'>('customers');
  const [search, setSearch] = useState('');

  // Tool tester state
  const [selectedTool, setSelectedTool] = useState<string>('get_customer');
  const [toolInput, setToolInput] = useState<string>('{"customer_id_or_email": "CUST-8021"}');
  const [testResult, setTestResult] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerId.toLowerCase().includes(search.toLowerCase()) ||
      o.description.toLowerCase().includes(search.toLowerCase())
  );

  const runDirectToolTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      let parsedArgs: any = {};
      try {
        parsedArgs = JSON.parse(toolInput);
      } catch (e) {
        throw new Error('Invalid JSON input for tool arguments.');
      }

      // We can invoke through chat API or test tool execution
      // For immediate verification, send test request to chat with tool command or dedicated test
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[DIRECT_TOOL_TEST] Please execute ${selectedTool} with args: ${JSON.stringify(parsedArgs)}`,
        }),
      });
      const data = await res.json();
      setTestResult(data.reply);
      onRefresh();
    } catch (err: any) {
      setTestResult({ error: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleToolPresetChange = (toolName: string) => {
    setSelectedTool(toolName);
    if (toolName === 'get_customer') {
      setToolInput('{"customer_id_or_email": "CUST-8021"}');
    } else if (toolName === 'lookup_order') {
      setToolInput('{"order_id_or_customer_id": "ORD-9410"}');
    } else if (toolName === 'process_refund') {
      setToolInput('{"order_id": "ORD-7722", "amount": 499.00, "reason": "Duplicate charge reversal"}');
    } else if (toolName === 'escalate_to_human') {
      setToolInput('{"queue": "Senior Fraud & Security Desk", "urgency": "High", "case_summary": "2FA device lost in transit", "draft_case_notes": "Customer CUST-6318 unable to provide 2FA token. Requires out-of-band verification.", "popia_flags": ["Section 19 Security Safeguards"]}');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            <span>Local H9loop Client Database & Ledger</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Isolated local synthetic data store accessible strictly via the 4 tools: <code className="text-cyan-300 font-mono">get_customer</code>, <code className="text-cyan-300 font-mono">lookup_order</code>, <code className="text-cyan-300 font-mono">process_refund</code>, and <code className="text-cyan-300 font-mono">escalate_to_human</code>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sub tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
            <button
              onClick={() => setActiveSubTab('customers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeSubTab === 'customers'
                  ? 'bg-slate-800 text-cyan-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Clients ({customers.length})
            </button>
            <button
              onClick={() => setActiveSubTab('orders')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeSubTab === 'orders'
                  ? 'bg-slate-800 text-cyan-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveSubTab('tester')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeSubTab === 'tester'
                  ? 'bg-slate-800 text-cyan-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tool Tester
            </button>
          </div>
        </div>
      </div>

      {/* SubTab 1: Customers View */}
      {activeSubTab === 'customers' && (
        <div className="space-y-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers by name, company, or ID..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Client ID</th>
                    <th className="py-3 px-4">Name / Company</th>
                    <th className="py-3 px-4">Account Tier</th>
                    <th className="py-3 px-4">POPIA & Payment</th>
                    <th className="py-3 px-4">Session Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-cyan-300 font-semibold text-[11px]">
                        {c.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-100">{c.name}</div>
                        <div className="text-slate-400 text-[11px]">{c.company}</div>
                        <div className="text-slate-500 font-mono text-[10px]">{c.email}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300 text-[11px]">
                        {c.tier}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-300 font-mono text-[11px]">{c.maskedPaymentMethod}</div>
                        <div className="text-emerald-400 text-[10px] font-mono flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          POPIA Consented
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                          c.verifiedInSession
                            ? 'bg-emerald-950 border border-emerald-800 text-emerald-300'
                            : 'bg-amber-950 border border-amber-800 text-amber-300'
                        }`}>
                          {c.verifiedInSession ? 'Session Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onSelectCustomer(c.id)}
                          className="px-2.5 py-1 text-xs font-medium text-cyan-300 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 rounded transition-colors whitespace-nowrap"
                        >
                          Load in Resolver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 2: Orders View */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders by Order ID or Customer ID..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer ID</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-right">Amount (ZAR)</th>
                    <th className="py-3 px-4">Payment Gateway</th>
                    <th className="py-3 px-4">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-cyan-300 font-semibold text-[11px]">
                        {o.id}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300 text-[11px]">
                        {o.customerId}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-slate-200 font-medium">{o.description}</div>
                        <div className="text-slate-500 font-mono text-[10px] mt-0.5">
                          Date: {new Date(o.date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-100">
                        R{o.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        <div>{o.paymentGateway}</div>
                        <div className="text-[10px] text-slate-500">{o.gatewayReference}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                          o.status === 'COMPLETED'
                            ? 'bg-slate-800 text-slate-300 border border-slate-700'
                            : o.status === 'REFUNDED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : o.status === 'PARTIALLY_REFUNDED'
                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                            : o.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800 font-semibold'
                            : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Live Direct Tool Tester */}
      {activeSubTab === 'tester' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white tracking-tight">
              Direct Tool Execution Console (4 Local Tools)
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Directly test any of the 4 autonomous database tools to inspect parameter validation, POPIA masking, and autonomy rules.
          </p>

          {/* Tool selector buttons */}
          <div className="flex items-center gap-2">
            {['get_customer', 'lookup_order', 'process_refund', 'escalate_to_human'].map((tool) => (
              <button
                key={tool}
                onClick={() => handleToolPresetChange(tool)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                  selectedTool === tool
                    ? 'bg-cyan-950 border-cyan-700 text-cyan-300 font-semibold'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tool}()
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono text-slate-400">
              Tool Input JSON Parameters:
            </label>
            <textarea
              rows={4}
              value={toolInput}
              onChange={(e) => setToolInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={runDirectToolTest}
              disabled={isTesting}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Terminal className="w-4 h-4" />
              <span>{isTesting ? 'Executing Tool...' : 'Execute Tool via Resolver'}</span>
            </button>
          </div>

          {testResult && (
            <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
              <h5 className="text-xs font-mono font-semibold text-slate-300">
                Execution Output & Tool Telemetry:
              </h5>
              <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap max-h-60 overflow-y-auto">
                {typeof testResult === 'string'
                  ? testResult
                  : JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
