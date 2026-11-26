export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  vatNumber?: string;
  tier: string;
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
  id: string;
  customerId: string;
  date: string;
  amount: number;
  currency: 'ZAR' | 'USD';
  description: string;
  status: 'COMPLETED' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'DISPUTED' | 'PENDING_APPROVAL';
  paymentGateway: string;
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

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  toolInvocations?: Array<{
    name: string;
    args: any;
    result: any;
  }>;
  activeSkill?: string;
  draftNotesPreview?: string;
  autonomyAlert?: string;
}
