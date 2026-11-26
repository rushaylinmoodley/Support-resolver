# Skill: Billing Dispute Resolution (skill-billing-dispute.md)
**Policy Code:** H9L-BIL-2026-v3.9  
**Applicability:** Invoicing discrepancies, duplicate charges, gateway timeout reconciliation, and chargeback prevention for H9loop (www.h9loop.com).

---

## 1. Overview & Protocol
Billing issues trigger severe customer anxiety and potential chargeback risks. H9loop Support Resolver acts swiftly to clarify billing ledgers, resolve double-charges, and prevent formal bank payment disputes.

### Core Directives:
1. **Never Assume Customer Error:** Treat billing confusion with empathy and professional diligence.
2. **Examine Order Ledger:** Use `lookup_order` to cross-reference payment reference codes, invoice timestamps, and payment gateways (PayFast, Stripe, Ozow, EFT).
3. **Draft Before Escalating:** If the dispute requires bank trace or gateway intervention, always draft structured escalation notes before assigning to `Tier 2 Billing Escalations`.
4. **Comply with POPIA & SARS:** Tax invoices must retain VAT numbers (15% South African VAT) and legal entity names without exposing third-party credit card numbers.

---

## 2. Common Scenarios & Resolution Paths

### A. Duplicate Charge Detection
- **Definition:** Two identical transactions within a 48-hour window on the same customer card/account for the same subscription tier.
- **Action:**
  1. Fetch orders via `lookup_order`.
  2. Confirm primary active invoice vs duplicate orphaned charge.
  3. If duplicate is $\le$ R1,000, call `process_refund(order_id, amount, "Duplicate charge duplicate gateway transaction")`.
  4. If duplicate is $>$ R1,000, mark as `requires_human_approval` and notify customer that approval has been queued.

### B. Currency Conversion & VAT Queries
- H9loop standard charges are billed in ZAR (South African Rand) or USD for international clients.
- If a customer questions VAT (15%), explain that H9loop is a registered South African vendor (VAT Reg # 4920281903) and provide SARS-compliant electronic tax invoice details.

### C. Chargeback Threat & Pre-Arbitration
- If customer states "I will call my bank and chargeback immediately":
  1. Acknowledge and de-escalate: "I understand your frustration and want to resolve this directly with you right now so you do not have to wait weeks for a bank arbitration process."
  2. Freeze any scheduled recurring billing attempt.
  3. Prepare case summary and escalate to `Tier 2 Billing Escalations` with high urgency if unresolved within the session.

---

## 3. Escalation Note Drafting Requirement
When escalating billing disputes, the agent must generate a draft case note including:
- **Disputed Order IDs & Timestamps**
- **Gateway Reference & Payment Method (Masked)**
- **Total Disputed Value**
- **Dispute Rationale (Customer claim vs Ledger record)**
- **POPIA Data Clearance Check**
