/**
 * Local H9loop Client Database Tools
 * 4 Tools: get_customer, lookup_order, process_refund, escalate_to_human
 * Strict POPIA Compliance and Autonomy Guardrails
 */

import { db, AuditRecord } from './database.js';

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  autonomyNotice?: string;
  auditRecordId?: string;
}

const LARGE_REFUND_THRESHOLD_ZAR = 1000.00;

export const H9LOOP_TOOLS_DEFINITIONS = [
  {
    name: 'get_customer',
    description: 'Lookup customer profile and verification status in local H9loop client database by Customer ID (e.g. CUST-8021) or email address. Never fabricates records. Returns POPIA-sanitized profile.',
    parameters: {
      type: 'OBJECT',
      properties: {
        customer_id_or_email: {
          type: 'STRING',
          description: 'The customer identifier (e.g. CUST-8021 or user@example.com)',
        },
      },
      required: ['customer_id_or_email'],
    },
  },
  {
    name: 'lookup_order',
    description: 'Lookup order details, payment gateway reference, items, and refundability in local H9loop order ledger by Order ID (e.g. ORD-9410) or Customer ID.',
    parameters: {
      type: 'OBJECT',
      properties: {
        order_id_or_customer_id: {
          type: 'STRING',
          description: 'The Order ID (e.g. ORD-9410) or Customer ID (e.g. CUST-8021)',
        },
      },
      required: ['order_id_or_customer_id'],
    },
  },
  {
    name: 'process_refund',
    description: 'Execute a refund for an eligible order. Autonomy rule: Refunds exceeding R1,000 ZAR require human supervisor approval before execution and will be placed in the Human Review Queue.',
    parameters: {
      type: 'OBJECT',
      properties: {
        order_id: {
          type: 'STRING',
          description: 'The Order ID to refund (e.g. ORD-9410)',
        },
        amount: {
          type: 'NUMBER',
          description: 'The refund amount in ZAR (e.g. 499.00 or 3450.00)',
        },
        reason: {
          type: 'STRING',
          description: 'Explicit justification according to skill-refund-eligibility.md (e.g., "Duplicate subscription billing within 48h")',
        },
        requires_human_approval: {
          type: 'BOOLEAN',
          description: 'Set to true if amount > R1,000 ZAR or if supervisor sign-off is needed.',
        },
      },
      required: ['order_id', 'amount', 'reason'],
    },
  },
  {
    name: 'escalate_to_human',
    description: 'Escalate risky or complex case to a human desk. Autonomy rule: Always draft comprehensive escalation case notes before acting. Logs for supervisor review.',
    parameters: {
      type: 'OBJECT',
      properties: {
        queue: {
          type: 'STRING',
          description: 'Target escalation queue: "Tier 2 Billing Escalations", "Senior Fraud & Security Desk", "Executive Dispute Desk", or "POPIA Compliance Officer".',
        },
        urgency: {
          type: 'STRING',
          description: 'Priority level: "Low", "Medium", "High", or "Critical".',
        },
        case_summary: {
          type: 'STRING',
          description: '1-2 sentence high-level executive summary of the case and rationale for human handover.',
        },
        draft_case_notes: {
          type: 'STRING',
          description: 'MANDATORY: Detailed structured draft case notes including customer identity, verification state, verified orders, steps taken, and recommended human action.',
        },
        popia_flags: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Any POPIA considerations (e.g. "Section 24 Erasure", "Special Personal Information", "Identity Verified").',
        },
      },
      required: ['queue', 'urgency', 'case_summary', 'draft_case_notes'],
    },
  },
];

export async function executeTool(name: string, args: any): Promise<ToolResult> {
  const timestamp = new Date().toISOString();

  // Log action in persistent memory
  const memory = db.memory;
  memory.keyCaseFacts.actionHistory.push({
    tool: name,
    input: args,
    result: null,
    timestamp,
  });

  switch (name) {
    case 'get_customer': {
      const query = (args.customer_id_or_email || '').trim().toLowerCase();
      if (!query) {
        return { success: false, error: 'Customer identifier is required.' };
      }

      const customer = db.customers.find(
        (c) => c.id.toLowerCase() === query || c.email.toLowerCase() === query
      );

      if (!customer) {
        return {
          success: false,
          error: `Customer '${args.customer_id_or_email}' not found in local H9loop database. Do not invent customer details. Ask customer politely to confirm their account email or H9loop Customer ID.`,
        };
      }

      // Update case facts
      memory.keyCaseFacts.customerId = customer.id;
      memory.keyCaseFacts.customerName = customer.name;
      memory.keyCaseFacts.verified = customer.verifiedInSession;

      // Find associated orders
      const customerOrders = db.orders.filter((o) => o.customerId === customer.id);

      return {
        success: true,
        data: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          company: customer.company,
          vatNumber: customer.vatNumber,
          tier: customer.tier,
          activeSince: customer.activeSince,
          accountStatus: customer.accountStatus,
          popiaConsent: customer.popiaConsent,
          popiaConsentDate: customer.popiaConsentDate,
          paymentMethod: customer.maskedPaymentMethod,
          billingAddress: customer.billingAddress,
          verifiedInSession: customer.verifiedInSession,
          securityVerificationQuestion: customer.securityQuestions.question,
          totalOrdersCount: customerOrders.length,
          recentOrders: customerOrders.map((o) => ({
            id: o.id,
            date: o.date,
            amount: `R${o.amount.toFixed(2)}`,
            currency: o.currency,
            status: o.status,
            description: o.description,
            refundable: o.refundable,
          })),
        },
      };
    }

    case 'lookup_order': {
      const query = (args.order_id_or_customer_id || '').trim().toUpperCase();
      if (!query) {
        return { success: false, error: 'Order ID or Customer ID is required.' };
      }

      // Match by order ID
      const order = db.orders.find((o) => o.id.toUpperCase() === query);
      if (order) {
        if (!memory.keyCaseFacts.lookedUpOrders.includes(order.id)) {
          memory.keyCaseFacts.lookedUpOrders.push(order.id);
        }
        return {
          success: true,
          data: {
            orderId: order.id,
            customerId: order.customerId,
            date: order.date,
            amount: order.amount,
            currency: order.currency,
            formattedAmount: `R${order.amount.toFixed(2)}`,
            description: order.description,
            status: order.status,
            paymentGateway: order.paymentGateway,
            gatewayReference: order.gatewayReference,
            refundable: order.refundable,
            refundedAmount: order.refundedAmount,
            remainingRefundable: order.amount - order.refundedAmount,
            items: order.items,
          },
        };
      }

      // Match by customer ID
      const customerOrders = db.orders.filter((o) => o.customerId.toUpperCase() === query);
      if (customerOrders.length > 0) {
        customerOrders.forEach((o) => {
          if (!memory.keyCaseFacts.lookedUpOrders.includes(o.id)) {
            memory.keyCaseFacts.lookedUpOrders.push(o.id);
          }
        });
        return {
          success: true,
          data: {
            customerId: query,
            orderCount: customerOrders.length,
            orders: customerOrders.map((o) => ({
              orderId: o.id,
              date: o.date,
              amount: o.amount,
              currency: o.currency,
              formattedAmount: `R${o.amount.toFixed(2)}`,
              description: o.description,
              status: o.status,
              paymentGateway: o.paymentGateway,
              refundable: o.refundable,
            })),
          },
        };
      }

      return {
        success: false,
        error: `Order or Customer records for '${args.order_id_or_customer_id}' not found in H9loop ledger. Verify input.`,
      };
    }

    case 'process_refund': {
      const { order_id, amount, reason } = args;
      const parsedAmount = Number(amount);

      if (!order_id || isNaN(parsedAmount) || parsedAmount <= 0) {
        return {
          success: false,
          error: 'Valid order_id and positive amount are required.',
        };
      }

      const order = db.orders.find((o) => o.id.toUpperCase() === order_id.toUpperCase());
      if (!order) {
        return { success: false, error: `Order ${order_id} not found.` };
      }

      const customer = db.customers.find((c) => c.id === order.customerId);
      const customerName = customer ? customer.name : 'Unknown Customer';

      // Check if refund exceeds remaining refundable amount
      const maxAvailable = order.amount - order.refundedAmount;
      if (parsedAmount > maxAvailable) {
        return {
          success: false,
          error: `Requested refund of R${parsedAmount.toFixed(2)} exceeds remaining eligible balance of R${maxAvailable.toFixed(2)} for ${order.id}.`,
        };
      }

      // Large Refund Autonomy Guardrail: amount > R1,000 requires human approval
      const isLargeRefund = parsedAmount > LARGE_REFUND_THRESHOLD_ZAR;

      if (isLargeRefund) {
        // Enforce Human Approval Requirement
        const auditId = `AUD-${Date.now().toString().slice(-4)}`;
        const auditRecord: AuditRecord = {
          id: auditId,
          type: 'REFUND',
          timestamp,
          customerId: order.customerId,
          customerName,
          orderId: order.id,
          amount: parsedAmount,
          currency: order.currency,
          reason,
          popiaCompliant: true,
          popiaNotes: 'POPIA compliant financial reversal record created. Sensitive card details masked.',
          requiresHumanApproval: true,
          humanApprovalStatus: 'PENDING_APPROVAL',
          signedOff: false,
          policyVersion: memory.policyVersion,
        };

        db.auditLog.unshift(auditRecord);

        // Store in memory keyCaseFacts
        memory.keyCaseFacts.pendingHumanApproval = {
          id: auditId,
          orderId: order.id,
          amount: parsedAmount,
          reason,
          customerName,
          customerId: order.customerId,
          status: 'PENDING',
          timestamp,
        };

        order.status = 'PENDING_APPROVAL';

        return {
          success: true,
          autonomyNotice: `AUTONOMY RULE TRIGGERED: Refund amount of R${parsedAmount.toFixed(2)} exceeds the R${LARGE_REFUND_THRESHOLD_ZAR.toFixed(2)} threshold. Action queued for Human Supervisor Approval.`,
          auditRecordId: auditId,
          data: {
            status: 'PENDING_HUMAN_APPROVAL',
            auditId,
            orderId: order.id,
            amount: parsedAmount,
            currency: order.currency,
            reason,
            actionRequired: 'Human supervisor must review and sign off in the Review Queue before payout dispatch.',
            customerNotice: `A refund of R${parsedAmount.toFixed(2)} for ${order.id} has been drafted and submitted for supervisor sign-off. Inform the client that their request has been fast-tracked for supervisor review.`,
          },
        };
      }

      // Standard automated refund (<= R1,000)
      order.refundedAmount += parsedAmount;
      order.status = order.refundedAmount >= order.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
      order.refundable = order.refundedAmount < order.amount;

      const auditId = `AUD-${Date.now().toString().slice(-4)}`;
      const auditRecord: AuditRecord = {
        id: auditId,
        type: 'REFUND',
        timestamp,
        customerId: order.customerId,
        customerName,
        orderId: order.id,
        amount: parsedAmount,
        currency: order.currency,
        reason,
        popiaCompliant: true,
        popiaNotes: 'Standard autonomous refund within policy threshold (<= R1,000). Masked gateway token updated.',
        requiresHumanApproval: false,
        humanApprovalStatus: 'AUTO_RESOLVED',
        approvedBy: 'H9loop Support Resolver (Autonomous)',
        signedOff: false, // Logged and surfaced for supervisor review
        policyVersion: memory.policyVersion,
      };

      db.auditLog.unshift(auditRecord);

      return {
        success: true,
        auditRecordId: auditId,
        data: {
          status: 'COMPLETED',
          auditId,
          orderId: order.id,
          refundedAmount: parsedAmount,
          remainingBalance: order.amount - order.refundedAmount,
          gatewayReference: order.gatewayReference,
          estimatedClearing: '2 to 5 business days depending on customer banking institution.',
          message: `Successfully processed refund of R${parsedAmount.toFixed(2)} for Order ${order.id}. Audit log updated and surfaced for review.`,
        },
      };
    }

    case 'escalate_to_human': {
      const { queue, urgency, case_summary, draft_case_notes, popia_flags } = args;

      if (!draft_case_notes || draft_case_notes.trim().length < 15) {
        return {
          success: false,
          error: 'AUTONOMY RULE VIOLATION: You must draft comprehensive escalation case notes before acting. Please prepare draft case notes detailing customer identity, verification state, problem statement, and recommended action.',
        };
      }

      const customerId = memory.keyCaseFacts.customerId || 'UNKNOWN_CUSTOMER';
      const customerName = memory.keyCaseFacts.customerName || 'Unidentified Client';

      // Record in memory keyCaseFacts
      memory.keyCaseFacts.draftEscalationNotes = {
        queue: queue || 'Tier 2 Billing Escalations',
        urgency: urgency || 'Medium',
        caseSummary: case_summary,
        draftCaseNotes: draft_case_notes,
        popiaFlags: popia_flags || ['Data Minimization Enforced'],
        createdAt: timestamp,
      };

      const auditId = `AUD-${Date.now().toString().slice(-4)}`;
      const auditRecord: AuditRecord = {
        id: auditId,
        type: 'ESCALATION',
        timestamp,
        customerId,
        customerName,
        reason: case_summary,
        queue: queue || 'Tier 2 Billing Escalations',
        urgency: urgency || 'Medium',
        draftCaseNotes: draft_case_notes,
        popiaCompliant: true,
        popiaNotes: `POPIA safeguards verified. Flags: ${(popia_flags || []).join(', ') || 'Standard Compliance'}`,
        requiresHumanApproval: false,
        humanApprovalStatus: 'AUTO_RESOLVED',
        signedOff: false, // Surfaced for review
        policyVersion: memory.policyVersion,
      };

      db.auditLog.unshift(auditRecord);

      return {
        success: true,
        auditRecordId: auditId,
        data: {
          status: 'ESCALATED',
          trackingId: auditId,
          queue,
          urgency,
          summary: case_summary,
          draftNotesSaved: true,
          message: `Case successfully escalated to ${queue} with priority ${urgency}. Surfaced in Supervisor Review Queue.`,
        },
      };
    }

    default:
      return { success: false, error: `Tool '${name}' is not recognized.` };
  }
}
