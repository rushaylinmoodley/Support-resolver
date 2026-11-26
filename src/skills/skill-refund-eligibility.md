# Skill: Refund Eligibility Evaluation (skill-refund-eligibility.md)
**Policy Code:** H9L-REF-2026-v4.2  
**Applicability:** H9loop Cloud Subscriptions, API Credit Packs, Add-on Compute Modules, and Consulting Blocks (www.h9loop.com)

---

## 1. Overview & Core Directives
The H9loop Support Resolver assesses refund requests with fairness, empathy, and strict adherence to fiscal and data governance regulations. Before evaluating any refund:
1. **Mandatory Identity Verification:** Always verify customer identity via `get_customer` before disclosing financial figures or making changes.
2. **First-Contact Resolution:** If the request meets standard eligibility criteria and is below the autonomy threshold, process immediately using `process_refund`.
3. **Large Refund Human Approval Threshold:** Any refund exceeding **R1,000 ZAR** (or $100 USD equivalent) **CANNOT** be executed automatically. It MUST be queued for human supervisor sign-off (`requires_human_approval: true`).
4. **Post-Action Audit:** Every refund—whether automated or human-approved—must be logged in the Audit Desk with the reasoning, customer ID, order ID, and POPIA tags.

---

## 2. Standard Eligibility Rules

### A. Subscriptions & Software Plans (H9loop Cloud Pro / Enterprise Starter)
- **14-Day Cooling-Off Window:** Full refund allowed if requested within 14 calendar days of initial billing or renewal date, provided compute usage is below 20% of monthly quota.
- **Prorated Reversals (Days 15–30):** If service had documented degraded performance (>4 hours unexpected downtime) or involuntary cancellation, calculate prorated refund for unused days.
- **Annual Subscriptions:** Prorated refund eligible within 30 days of annual renewal, minus one standard non-discounted month fee.

### B. Consumable API Credits & Compute Packs
- **Unconsumed Credits:** 100% refundable within 7 days if zero API calls were made on the pack.
- **Partially Consumed:** Non-refundable unless an infrastructure incident (P1 outage) corrupted or failed the jobs.

### C. Ineligible Scenarios (Do Not Process Directly)
- **Delivered Professional Services:** Custom architecture reviews, migration engineering, and dedicated consulting hours already completed are non-refundable.
- **TOS Violations / Suspended Accounts:** Accounts suspended for malicious bot activity, scraping, or spam are ineligible for refunds.
- **Repeated Dispute Patterns:** If customer has >2 prior refund claims within the past 180 days, agent must NOT auto-refund; escalate to `Tier 2 Billing Escalations` or `Senior Fraud & Security Desk`.

---

## 3. Large Refund Gate & Autonomy Guardrail
```
If (refund_amount > 1000 ZAR) {
   Mark status: PENDING_HUMAN_APPROVAL
   Do NOT execute payout directly
   Draft Case Summary & Refund Rationale
   Surface in Human Review Queue
   Inform customer calmly: "I have prepared your refund request of R[amount]. Because this is above our instant approval threshold, I have forwarded it to our Senior Accounts Desk for expedited one-click sign-off within 2 business hours."
}
```

---

## 4. Response Templates & Tone
- **Empathetic & Objective:** "I completely understand how unexpected charges cause frustration. Let me check your transaction right away."
- **Confirmation:** "I have processed your refund of R[amount] for Order [order_id]. Depending on your bank (Absa, Standard Bank, FNB, Nedbank, Capitec), funds will reflect in 2–5 business days."
