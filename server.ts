/**
 * Express Server for H9loop Support Resolver
 * Mounts Vite middleware in development on port 3000
 * Serves agent API, tools, persistent memory, and database endpoints
 */

import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './server/database.js';
import { processAgentTurn, SKILLS_CONTENT, ChatMessage } from './server/agentEngine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory chat history for current session
let sessionChatHistory: ChatMessage[] = [
  {
    id: 'MSG-INIT',
    sender: 'agent',
    text: `Hello and welcome to H9loop Client Care. I am the **H9loop Support Resolver** (Policy v4.2). 

I am equipped to resolve your refund, billing dispute, account access, or POPIA privacy requests directly on first contact. If you have an inquiry, please share your Customer ID (e.g. \`CUST-8021\`) or order details.`,
    timestamp: new Date().toISOString(),
    activeSkill: 'skill-refund-eligibility.md',
  },
];

// --- API ENDPOINTS ---

// 1. Chat turn
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    // Append user message
    const userMsg: ChatMessage = {
      id: 'MSG-' + Date.now(),
      sender: 'user',
      text: message,
      timestamp: new Date().toISOString(),
    };
    sessionChatHistory.push(userMsg);

    // Run agent reasoning engine
    const agentMsg = await processAgentTurn(message, sessionChatHistory);
    sessionChatHistory.push(agentMsg);

    res.json({
      reply: agentMsg,
      history: sessionChatHistory,
      memory: db.memory,
      auditLog: db.auditLog,
    });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// 2. Chat history
app.get('/api/chat/history', (_req: Request, res: Response) => {
  res.json({ history: sessionChatHistory });
});

// 3. Database explorer
app.get('/api/database', (_req: Request, res: Response) => {
  res.json({
    customers: db.customers,
    orders: db.orders,
    auditLog: db.auditLog,
  });
});

// 4. Persistent memory & policy
app.get('/api/memory', (_req: Request, res: Response) => {
  res.json(db.memory);
});

app.post('/api/memory', (req: Request, res: Response) => {
  const { policyVersion, toneGuide, escalationQueues } = req.body;
  if (policyVersion) db.memory.policyVersion = policyVersion;
  if (toneGuide) db.memory.toneGuide = { ...db.memory.toneGuide, ...toneGuide };
  if (escalationQueues) db.memory.escalationQueues = escalationQueues;
  res.json(db.memory);
});

// 5. Skills markdown content
app.get('/api/skills', (_req: Request, res: Response) => {
  res.json(SKILLS_CONTENT);
});

// 6. Large Refund Human Supervisor Approval Action
app.post('/api/approve-refund', (req: Request, res: Response) => {
  const { auditId, action, reviewerNotes, reviewerName } = req.body;
  // action: 'APPROVE' | 'REJECT'
  const record = db.auditLog.find((a) => a.id === auditId);
  if (!record) {
    return res.status(404).json({ error: `Audit record ${auditId} not found.` });
  }

  const supervisor = reviewerName || 'Human Supervisor (Support Desk Manager)';
  const now = new Date().toISOString();

  if (action === 'APPROVE') {
    record.humanApprovalStatus = 'APPROVED_BY_HUMAN';
    record.approvedBy = supervisor;
    record.signedOff = true;
    record.signedOffAt = now;
    if (reviewerNotes) record.popiaNotes += ` | Supervisor Notes: ${reviewerNotes}`;

    // Update order status and refunded amounts
    if (record.orderId) {
      const order = db.orders.find((o) => o.id === record.orderId);
      if (order && record.amount) {
        order.refundedAmount += record.amount;
        order.status = order.refundedAmount >= order.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
        order.refundable = order.refundedAmount < order.amount;
      }
    }

    if (db.memory.keyCaseFacts.pendingHumanApproval && db.memory.keyCaseFacts.pendingHumanApproval.id === auditId) {
      db.memory.keyCaseFacts.pendingHumanApproval.status = 'APPROVED';
    }

    // Post confirmation message to chat
    sessionChatHistory.push({
      id: 'MSG-' + Date.now(),
      sender: 'system',
      text: `✅ **Human Supervisor Action Confirmed:** Large refund of **R${(record.amount || 0).toFixed(2)}** for **Order ${record.orderId}** has been formally **APPROVED** by ${supervisor}. Payment reversal gateway command transmitted.`,
      timestamp: now,
    });

    return res.json({ success: true, message: 'Refund approved by supervisor.', record });
  } else {
    record.humanApprovalStatus = 'REJECTED_BY_HUMAN';
    record.approvedBy = supervisor;
    record.signedOff = true;
    record.signedOffAt = now;
    if (reviewerNotes) record.popiaNotes += ` | Declined Reason: ${reviewerNotes}`;

    if (record.orderId) {
      const order = db.orders.find((o) => o.id === record.orderId);
      if (order) order.status = 'COMPLETED';
    }

    if (db.memory.keyCaseFacts.pendingHumanApproval && db.memory.keyCaseFacts.pendingHumanApproval.id === auditId) {
      db.memory.keyCaseFacts.pendingHumanApproval.status = 'REJECTED';
    }

    sessionChatHistory.push({
      id: 'MSG-' + Date.now(),
      sender: 'system',
      text: `⚠️ **Human Supervisor Action:** Large refund for **Order ${record.orderId}** was **DECLINED** by ${supervisor}. Reason: ${reviewerNotes || 'Requires manual contract review.'}`,
      timestamp: now,
    });

    return res.json({ success: true, message: 'Refund declined by supervisor.', record });
  }
});

// 7. Human Supervisor Sign-Off on Escalation or Audit
app.post('/api/sign-off-escalation', (req: Request, res: Response) => {
  const { auditId, notes, reviewerName } = req.body;
  const record = db.auditLog.find((a) => a.id === auditId);
  if (!record) {
    return res.status(404).json({ error: `Record ${auditId} not found.` });
  }

  record.signedOff = true;
  record.signedOffAt = new Date().toISOString();
  record.approvedBy = reviewerName || 'Senior Compliance Reviewer';
  if (notes) record.popiaNotes += ` | Reviewer Sign-Off: ${notes}`;

  res.json({ success: true, record });
});

// 8. Reset session or load demo scenario
app.post('/api/reset', (req: Request, res: Response) => {
  const { scenarioId } = req.body;
  if (scenarioId) {
    db.loadScenario(scenarioId);
  } else {
    db.reset();
  }

  sessionChatHistory = [
    {
      id: 'MSG-INIT',
      sender: 'agent',
      text: `Hello and welcome to H9loop Client Care. I am the **H9loop Support Resolver** (Policy v4.2). 

I am equipped to resolve your refund, billing dispute, account access, or POPIA privacy requests directly on first contact. If you have an inquiry, please share your Customer ID (e.g. \`CUST-8021\`) or order details.`,
      timestamp: new Date().toISOString(),
      activeSkill: 'skill-refund-eligibility.md',
    },
  ];

  res.json({ success: true, memory: db.memory, history: sessionChatHistory });
});

// 9. Manual customer verification toggle (for operator testing)
app.post('/api/verify-customer', (req: Request, res: Response) => {
  const { customerId, verified } = req.body;
  const customer = db.customers.find((c) => c.id === customerId);
  if (customer) {
    customer.verifiedInSession = Boolean(verified);
    db.memory.keyCaseFacts.verified = Boolean(verified);
    db.memory.keyCaseFacts.verificationMethod = verified ? 'Manual Operator Verification Bypass' : undefined;
    return res.json({ success: true, customer });
  }
  res.status(404).json({ error: 'Customer not found' });
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // Development mode: Vite dev server middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`H9loop Support Resolver running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
