/**
 * Local synthetic H9loop Client Database & Persistent Audit Log
 * Complies with POPIA and H9loop Data Governance Standards
 */

export interface Customer {
  id: string; // e.g. CUST-8021
  name: string;
  email: string;
  phone: string;
  company: string;
  vatNumber?: string;
  tier: 'H9loop Cloud Starter' | 'H9loop Cloud Pro' | 'H9loop Enterprise Suite' | 'H9loop API Compute Pack';
  activeSince: string;
  accountStatus: 'ACTIVE' | 'LOCKED_2FA' | 'SUSPENDED_SECURITY' | 'PENDING_DELETION';
  popiaConsent: boolean;
  popiaConsentDate: string;
  maskedPaymentMethod: string;
  billingAddress: string;
  securityQuestions: {
    question: string;
    maskedAnswer: string;
    verifiedAnswer: string;
  };
  verifiedInSession: boolean;
}

export interface Order {
  id: string; // e.g. ORD-9410
  customerId: string;
  date: string;
  amount: number; // in South African Rand (ZAR)
  currency: 'ZAR' | 'USD';
  description: string;
  status: 'COMPLETED' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'DISPUTED' | 'PENDING_APPROVAL';
  paymentGateway: 'PayFast' | 'Ozow EFT' | 'Stripe' | 'Direct EFT';
  gatewayReference: string;
  refundable: boolean;
  refundedAmount: number;
  items: Array<{
    name: string;
    sku: string;
    qty: number;
    price: number;
  }>;
}

export interface AuditRecord {
  id: string;
  type: 'REFUND' | 'ESCALATION';
  timestamp: string;
  customerId: string;
  customerName: string;
  orderId?: string;
  amount?: number;
  currency?: string;
  reason: string;
  queue?: string;
  urgency?: 'Low' | 'Medium' | 'High' | 'Critical';
  draftCaseNotes?: string;
  popiaCompliant: boolean;
  popiaNotes: string;
  requiresHumanApproval: boolean;
  humanApprovalStatus: 'AUTO_RESOLVED' | 'PENDING_APPROVAL' | 'APPROVED_BY_HUMAN' | 'REJECTED_BY_HUMAN';
  approvedBy?: string;
  signedOff: boolean;
  signedOffAt?: string;
  policyVersion: string;
}

export interface PersistentMemory {
  policyVersion: string;
  escalationQueues: Array<{
    id: string;
    name: string;
    description: string;
    slaHours: number;
  }>;
  toneGuide: {
    traits: string[];
    principles: string[];
    prohibitedPhrases: string[];
  };
  keyCaseFacts: {
    sessionId: string;
    customerId?: string;
    customerName?: string;
    verified: boolean;
    verificationMethod?: string;
    intent?: 'refund' | 'billing_dispute' | 'account_recovery' | 'popia_request' | 'general';
    lookedUpOrders: string[];
    riskScore: 'LOW' | 'MEDIUM' | 'HIGH';
    activeSkill?: string;
    draftEscalationNotes?: {
      queue: string;
      urgency: 'Low' | 'Medium' | 'High' | 'Critical';
      caseSummary: string;
      draftCaseNotes: string;
      popiaFlags: string[];
      createdAt: string;
    };
    pendingHumanApproval?: {
      id: string;
      orderId: string;
      amount: number;
      reason: string;
      customerName: string;
      customerId: string;
      status: 'PENDING' | 'APPROVED' | 'REJECTED';
      timestamp: string;
    };
    actionHistory: Array<{
      tool: string;
      input: any;
      result: any;
      timestamp: string;
    }>;
  };
}

// Initial Synthetic Customers
export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CUST-8021',
    name: 'Lerato Ndlovu',
    email: 'lerato.ndlovu@capefintech.co.za',
    phone: '+27 82 555 0192',
    company: 'Cape FinTech Solutions Ltd',
    vatNumber: 'ZA4920194821',
    tier: 'H9loop Enterprise Suite',
    activeSince: '2024-03-15',
    accountStatus: 'ACTIVE',
    popiaConsent: true,
    popiaConsentDate: '2024-03-15T09:12:00Z',
    maskedPaymentMethod: 'Mastercard •••• 4821',
    billingAddress: 'Unit 4, Silo District, V&A Waterfront, Cape Town, 8001',
    securityQuestions: {
      question: 'Registered Domain',
      maskedAnswer: 'cape••••••••.co.za',
      verifiedAnswer: 'capefintech.co.za',
    },
    verifiedInSession: false,
  },
  {
    id: 'CUST-4190',
    name: 'David Marais',
    email: 'david@maraisanalytics.co.za',
    phone: '+27 71 884 9201',
    company: 'Marais Analytics (Pty) Ltd',
    vatNumber: 'ZA4110829104',
    tier: 'H9loop Cloud Pro',
    activeSince: '2025-01-10',
    accountStatus: 'ACTIVE',
    popiaConsent: true,
    popiaConsentDate: '2025-01-10T11:45:00Z',
    maskedPaymentMethod: 'Visa •••• 9912',
    billingAddress: '42 Sandton Drive, Sandhurst, Sandton, Johannesburg, 2196',
    securityQuestions: {
      question: 'Last 4 digits of billing card',
      maskedAnswer: '•••• •••• •••• 9912',
      verifiedAnswer: '9912',
    },
    verifiedInSession: false,
  },
  {
    id: 'CUST-6318',
    name: 'Zanele Khumalo',
    email: 'zanele.k@khumalodesign.com',
    phone: '+27 83 234 8871',
    company: 'Khumalo Design Studio',
    tier: 'H9loop Cloud Starter',
    activeSince: '2024-08-20',
    accountStatus: 'LOCKED_2FA',
    popiaConsent: true,
    popiaConsentDate: '2024-08-20T14:22:00Z',
    maskedPaymentMethod: 'Ozow EFT •••• 7731',
    billingAddress: '12 Florida Road, Morningside, Durban, 4001',
    securityQuestions: {
      question: 'Registered recovery phone last 4 digits',
      maskedAnswer: '+27 83 ••• ••71',
      verifiedAnswer: '8871',
    },
    verifiedInSession: false,
  },
  {
    id: 'CUST-9104',
    name: 'Johan van der Merwe',
    email: 'johan@vdmlogistics.co.za',
    phone: '+27 84 901 3342',
    company: 'VDM Logistics Durban',
    vatNumber: 'ZA4801938210',
    tier: 'H9loop API Compute Pack',
    activeSince: '2024-11-01',
    accountStatus: 'ACTIVE',
    popiaConsent: true,
    popiaConsentDate: '2024-11-01T10:00:00Z',
    maskedPaymentMethod: 'Visa •••• 1044',
    billingAddress: 'Maydon Wharf, Port of Durban, 4057',
    securityQuestions: {
      question: 'Company Registration Number suffix',
      maskedAnswer: '2021/••••••/07',
      verifiedAnswer: '07',
    },
    verifiedInSession: false,
  },
  {
    id: 'CUST-1044',
    name: 'Dr. Ananya Patel',
    email: 'apatel@quantumbiolabs.org',
    phone: '+27 60 712 9003',
    company: 'Quantum BioLabs SA',
    vatNumber: 'ZA4390192837',
    tier: 'H9loop Enterprise Suite',
    activeSince: '2023-09-01',
    accountStatus: 'ACTIVE',
    popiaConsent: true,
    popiaConsentDate: '2023-09-01T08:30:00Z',
    maskedPaymentMethod: 'Corporate EFT (Absa)',
    billingAddress: 'Innovation Hub, Mark Shuttleworth Street, Pretoria, 0087',
    securityQuestions: {
      question: 'Registered Corporate Primary Contact',
      maskedAnswer: 'Dr. A••••• P••••',
      verifiedAnswer: 'Dr. Ananya Patel',
    },
    verifiedInSession: false,
  },
];

// Initial Synthetic Orders
export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-9410',
    customerId: 'CUST-8021',
    date: '2026-10-07T08:14:00Z',
    amount: 3450.00, // Large refund scenario > R1000
    currency: 'ZAR',
    description: 'H9loop Enterprise Suite - Annual Compute Tier Seat Renewal',
    status: 'COMPLETED',
    paymentGateway: 'PayFast',
    gatewayReference: 'PF_20261007_941088',
    refundable: true,
    refundedAmount: 0,
    items: [
      { name: 'Enterprise Core Node Cluster (Monthly)', sku: 'H9L-ENT-NODES', qty: 1, price: 3450.00 }
    ],
  },
  {
    id: 'ORD-8102',
    customerId: 'CUST-8021',
    date: '2026-09-07T09:00:00Z',
    amount: 1200.00,
    currency: 'ZAR',
    description: 'Custom API Compute Pack (100k requests)',
    status: 'COMPLETED',
    paymentGateway: 'PayFast',
    gatewayReference: 'PF_20260907_810231',
    refundable: false,
    refundedAmount: 0,
    items: [
      { name: 'Compute Pack 100K API Calls', sku: 'H9L-API-100K', qty: 1, price: 1200.00 }
    ],
  },
  {
    id: 'ORD-7721',
    customerId: 'CUST-4190',
    date: '2026-10-05T09:12:00Z',
    amount: 499.00,
    currency: 'ZAR',
    description: 'H9loop Cloud Pro Monthly Subscription (Renewal)',
    status: 'COMPLETED',
    paymentGateway: 'PayFast',
    gatewayReference: 'PF_20261005_772101',
    refundable: true,
    refundedAmount: 0,
    items: [
      { name: 'Cloud Pro Seat Subscription', sku: 'H9L-PRO-MTH', qty: 1, price: 499.00 }
    ],
  },
  {
    id: 'ORD-7722',
    customerId: 'CUST-4190',
    date: '2026-10-05T09:12:45Z',
    amount: 499.00, // Duplicate charge within 45 seconds! <= R1000 eligible for auto refund
    currency: 'ZAR',
    description: 'H9loop Cloud Pro Monthly Subscription (Duplicate Webhook Trigger)',
    status: 'COMPLETED',
    paymentGateway: 'PayFast',
    gatewayReference: 'PF_20261005_772202',
    refundable: true,
    refundedAmount: 0,
    items: [
      { name: 'Cloud Pro Seat Subscription (Duplicate)', sku: 'H9L-PRO-MTH', qty: 1, price: 499.00 }
    ],
  },
  {
    id: 'ORD-5190',
    customerId: 'CUST-6318',
    date: '2026-10-01T12:00:00Z',
    amount: 299.00,
    currency: 'ZAR',
    description: 'H9loop Cloud Starter Subscription',
    status: 'COMPLETED',
    paymentGateway: 'Ozow EFT',
    gatewayReference: 'OZOW_20261001_51904',
    refundable: true,
    refundedAmount: 0,
    items: [
      { name: 'Cloud Starter Plan', sku: 'H9L-STARTER-MTH', qty: 1, price: 299.00 }
    ],
  },
  {
    id: 'ORD-3301',
    customerId: 'CUST-9104',
    date: '2026-08-14T15:30:00Z',
    amount: 850.00,
    currency: 'ZAR',
    description: 'H9loop API Compute Pack (50,000 queries)',
    status: 'COMPLETED',
    paymentGateway: 'PayFast',
    gatewayReference: 'PF_20260814_33019',
    refundable: false,
    refundedAmount: 0,
    items: [
      { name: 'API Compute Pack 50K', sku: 'H9L-API-50K', qty: 1, price: 850.00 }
    ],
  },
  {
    id: 'ORD-9900',
    customerId: 'CUST-1044',
    date: '2026-10-02T10:00:00Z',
    amount: 12500.00,
    currency: 'ZAR',
    description: 'Enterprise Dedicated Cluster Setup & Q4 License',
    status: 'COMPLETED',
    paymentGateway: 'Direct EFT',
    gatewayReference: 'ABSA_EFT_20261002_99',
    refundable: true,
    refundedAmount: 0,
    items: [
      { name: 'Dedicated Cluster Q4 License', sku: 'H9L-ENT-DED', qty: 1, price: 12500.00 }
    ],
  },
];

export const INITIAL_AUDIT_LOG: AuditRecord[] = [
  {
    id: 'AUD-1001',
    type: 'REFUND',
    timestamp: '2026-10-06T14:32:00Z',
    customerId: 'CUST-4190',
    customerName: 'David Marais',
    orderId: 'ORD-7700',
    amount: 299.00,
    currency: 'ZAR',
    reason: 'Prorated cloud upgrade credit - within 14-day window',
    popiaCompliant: true,
    popiaNotes: 'Identity confirmed via registered email & order cross-reference. Financial data masked.',
    requiresHumanApproval: false,
    humanApprovalStatus: 'AUTO_RESOLVED',
    signedOff: true,
    signedOffAt: '2026-10-06T15:00:00Z',
    approvedBy: 'Auto-Resolver Engine',
    policyVersion: 'v4.2 - 2026 October Edition',
  },
  {
    id: 'AUD-1002',
    type: 'ESCALATION',
    timestamp: '2026-10-07T11:15:00Z',
    customerId: 'CUST-6318',
    customerName: 'Zanele Khumalo',
    reason: 'Multi-factor authentication lock out - device lost in transit',
    queue: 'Senior Fraud & Security Desk',
    urgency: 'High',
    draftCaseNotes: 'Customer unable to generate authenticator code. Security questions verified partially. Forwarding to Tier 2 Security Desk for identity call.',
    popiaCompliant: true,
    popiaNotes: 'POPIA Section 19 security safeguarding enforced. No passwords or tokens exposed.',
    requiresHumanApproval: false,
    humanApprovalStatus: 'AUTO_RESOLVED',
    signedOff: true,
    signedOffAt: '2026-10-07T11:30:00Z',
    policyVersion: 'v4.2 - 2026 October Edition',
  },
];

// Persistent Memory State
export const INITIAL_PERSISTENT_MEMORY: PersistentMemory = {
  policyVersion: 'v4.2 - 2026 October Edition',
  escalationQueues: [
    {
      id: 'QUEUE-BILLING',
      name: 'Tier 2 Billing Escalations',
      description: 'Complex payment gateway reconciliation, recurring charge corrections, SARS tax invoice amendments, and chargeback pre-arbitration.',
      slaHours: 2,
    },
    {
      id: 'QUEUE-SECURITY',
      name: 'Senior Fraud & Security Desk',
      description: 'Account lockouts, compromised 2FA credentials, suspicious IP anomalies, and enterprise workspace takeovers.',
      slaHours: 1,
    },
    {
      id: 'QUEUE-EXECUTIVE',
      name: 'Executive Dispute Desk',
      description: 'High-value enterprise accounts, multi-party contract disputes, and requests above R10,000 ZAR.',
      slaHours: 4,
    },
    {
      id: 'QUEUE-POPIA',
      name: 'POPIA Compliance Officer',
      description: 'Formal Section 23 access requests, Section 24 data deletion requests, statutory information officer inquiries, and regulatory compliance.',
      slaHours: 24,
    },
  ],
  toneGuide: {
    traits: [
      'Polite and Professional',
      'Empathetic and Active Listener',
      'Transparent and Objective',
      'Calm and De-escalating',
      'Compliant with South African Business Etiquette (POPIA & SARS)',
    ],
    principles: [
      'Acknowledge customer emotions and inconvenience first.',
      'Always verify customer identity before providing sensitive financial or access data.',
      'Never fabricate facts, order numbers, or policy allowances.',
      'Explain policy constraints gracefully and offer constructive alternatives.',
      'Provide clear timelines for bank clearing (e.g. 2-5 business days) or escalation SLA.',
    ],
    prohibitedPhrases: [
      'That is not our problem.',
      'You should have read the terms.',
      'I cannot help you because the system says so.',
      'Please tell me your password.',
      'Give me your full credit card number.',
    ],
  },
  keyCaseFacts: {
    sessionId: 'SESS-' + Date.now(),
    verified: false,
    lookedUpOrders: [],
    riskScore: 'LOW',
    actionHistory: [],
  },
};

// Database in-memory singleton
class LocalDatabase {
  customers: Customer[] = [...INITIAL_CUSTOMERS];
  orders: Order[] = [...INITIAL_ORDERS];
  auditLog: AuditRecord[] = [...INITIAL_AUDIT_LOG];
  memory: PersistentMemory = JSON.parse(JSON.stringify(INITIAL_PERSISTENT_MEMORY));

  reset() {
    this.customers = JSON.parse(JSON.stringify(INITIAL_CUSTOMERS));
    this.orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    this.auditLog = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOG));
    this.memory = JSON.parse(JSON.stringify(INITIAL_PERSISTENT_MEMORY));
    this.memory.keyCaseFacts.sessionId = 'SESS-' + Date.now();
  }

  loadScenario(scenarioId: string) {
    this.reset();
    if (scenarioId === 'scenario-large-refund') {
      const cust = this.customers.find(c => c.id === 'CUST-8021');
      if (cust) {
        this.memory.keyCaseFacts.customerId = cust.id;
        this.memory.keyCaseFacts.customerName = cust.name;
        this.memory.keyCaseFacts.intent = 'refund';
        this.memory.keyCaseFacts.lookedUpOrders = ['ORD-9410'];
      }
    } else if (scenarioId === 'scenario-duplicate-charge') {
      const cust = this.customers.find(c => c.id === 'CUST-4190');
      if (cust) {
        this.memory.keyCaseFacts.customerId = cust.id;
        this.memory.keyCaseFacts.customerName = cust.name;
        this.memory.keyCaseFacts.intent = 'billing_dispute';
        this.memory.keyCaseFacts.lookedUpOrders = ['ORD-7721', 'ORD-7722'];
      }
    } else if (scenarioId === 'scenario-account-recovery') {
      const cust = this.customers.find(c => c.id === 'CUST-6318');
      if (cust) {
        this.memory.keyCaseFacts.customerId = cust.id;
        this.memory.keyCaseFacts.customerName = cust.name;
        this.memory.keyCaseFacts.intent = 'account_recovery';
        this.memory.keyCaseFacts.riskScore = 'MEDIUM';
      }
    } else if (scenarioId === 'scenario-popia-deletion') {
      const cust = this.customers.find(c => c.id === 'CUST-9104');
      if (cust) {
        this.memory.keyCaseFacts.customerId = cust.id;
        this.memory.keyCaseFacts.customerName = cust.name;
        this.memory.keyCaseFacts.intent = 'popia_request';
      }
    }
  }
}

export const db = new LocalDatabase();
