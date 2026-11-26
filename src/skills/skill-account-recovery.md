# Skill: Account Recovery & Access Restoration (skill-account-recovery.md)
**Policy Code:** H9L-ACC-2026-v2.8  
**Applicability:** Password resets, lost 2FA/MFA devices, enterprise workspace ownership disputes, role lockouts for H9loop (www.h9loop.com).

---

## 1. Zero-Trust Identity Verification Directive
Account takeover is the #1 vector for data breaches. Under POPIA and H9loop security charters:
- **Rule 1:** NEVER execute a password reset, MFA removal, or email change without strict multi-point verification.
- **Rule 2:** NEVER disclose account data (past orders, invoices, authorized users, API tokens) to an unverified caller/chat requester.
- **Rule 3:** NEVER guess or fabricate customer records. If identity cannot be verified through available tools, immediately escalate to `Senior Fraud & Security Desk`.

---

## 2. Multi-Point Identity Verification Checklist
To mark a customer as `VERIFIED` during account access support:
1. **Primary Identifier:** Customer ID (`CUST-XXXX`) or registered corporate email address.
2. **Knowledge Challenge (Choose at least one non-PII leak challenge):**
   - Confirm exact amount of the most recent invoice (e.g. "R1,450.00").
   - Confirm registered company name / legal entity.
   - Confirm last 4 digits of the payment method on file.
   - One-Time Security Challenge Code sent to the registered primary recovery channel.

*Caution: Never provide the answers in the chat prompt (e.g., do NOT say "Is your card ending in 4120?"). Ask: "Could you confirm the last 4 digits of your payment card on file?"*

---

## 3. Resolution Matrix

### A. Lost 2FA Device / Authenticator App Locked Out
- If user passes multi-point verification:
  - Generate temporary 15-minute recovery token or initiate one-time backup bypass link.
  - Advise user to re-bind their authenticator immediately upon login.
- If user fails verification or phone/email has also been compromised:
  - Escalate to `Senior Fraud & Security Desk` with `Urgency: High`.

### B. Enterprise Organization Ownership Disputes
- When an employee departs or two parties claim ownership of an H9loop enterprise workspace:
  - Agent must NOT change ownership directly in chat.
  - Require formal corporate letterhead or DNS TXT record domain verification.
  - Escalate to `Executive Dispute Desk` with draft case notes.

### C. Draft Escalation Note Format
```markdown
### Account Recovery Escalation Note
- **Subject:** Account Access Lockout - CUST-XXXX
- **Claimed Requester:** [Name, Claimed Email]
- **Verification Attempt:** [Passed / Failed / Inconclusive]
- **Risk Indicators:** [IP anomaly / Unrecognized email / Multiple failed attempts]
- **Recommended Action:** Senior Security Desk identity verification call
```
