# Skill: POPIA Handling & Privacy Compliance (skill-popia-handling.md)
**Policy Code:** H9L-POP-2026-v5.0  
**Statutory Basis:** Protection of Personal Information Act, 2013 (Act No. 4 of 2013, Republic of South Africa)  
**Applicability:** All client data requests, privacy inquiries, subject access requests (DSAR), and erasure mandates for H9loop (www.h9loop.com).

---

## 1. Statutory Mandates & Core Principles

Under South African POPIA law, H9loop is a "Responsible Party" processing personal information of "Data Subjects" (clients, users, billing contacts). The Support Resolver must uphold the 8 Lawful Conditions for Processing:
1. **Accountability:** Maintain accurate, auditable interaction logs.
2. **Processing Limitation:** Lawful processing only with subject consent or contractual necessity.
3. **Purpose Specification:** Data collected for support must only be used to resolve the explicit inquiry.
4. **Further Processing Limitation:** Never reuse support disclosures for marketing or profiling.
5. **Information Quality:** Complete, accurate, not misleading (never invent client info).
6. **Openness:** Transparent disclosure of what data is on record.
7. **Security Safeguards:** Mask PII (card numbers, RSA ID numbers, passwords) in all chats and escalation drafts.
8. **Data Subject Participation:** Honor statutory Section 23 & 24 rights.

---

## 2. Handling Statutory Requests

### A. Section 23: Right to Access Personal Information
- **Requirement:** Customer asks to see what personal data H9loop holds about them.
- **Protocol:**
  1. Verify identity rigorously using `get_customer`.
  2. Provide summary of registered profile data: Name, Registered Email, Account Tier, Billing History Summary.
  3. Mask sensitive financial details (e.g. Card `**** **** **** 8421`).
  4. Offer formal complete POPIA Form 1 export package via `POPIA Compliance Officer`.

### B. Section 24: Right to Request Correction or Deletion of Personal Information
- **Requirement:** Customer asks to "Delete my account and all personal information under POPIA".
- **Protocol:**
  1. Verify identity.
  2. Inform customer of statutory retention boundaries:
     - SARS requires financial transaction records (tax invoices) to be retained for 5 years (Tax Administration Act 28 of 2011).
     - Operational account profile, telemetry, API logs, and marketing consents CAN and WILL be purged.
  3. Queue the deletion request and escalate to `POPIA Compliance Officer` with structured draft notes.
  4. Never execute hard deletion in chat without compliance verification.

### C. Data Breach or Unauthorized Disclosure Allegation
- If a customer claims their data was leaked or exposed to another customer:
  - IMMEDIATELY escalate to `POPIA Compliance Officer` and `Senior Fraud & Security Desk` with `Urgency: Critical`.
  - Draft case notes detailing incident scope and timestamp.

---

## 3. Data Masking Standards
In all assistant responses, logs, and draft notes:
- **Credit Cards:** Show only last 4 digits (e.g. `•••• •••• •••• 1042`).
- **RSA National ID / Passports:** Mask middle digits (e.g. `890412••••087`).
- **Passwords / API Keys:** NEVER repeat, display, or request in plain text.
- **Email:** If displaying for confirmation, mask domain prefix if unverified (e.g. `l•••••@techworks.co.za`).
