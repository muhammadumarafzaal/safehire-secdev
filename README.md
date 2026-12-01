# 🛡️ SafeHire: Verified Credential & Skill-Match Recruitment Portal

> **Secure Software Development (SSD) — Final Semester Project Release (Final Activity 8)**  
> **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus  
> **Team Members:**  
> - **Muhammad Umar Afzaal** (`23F-3106`) &mdash; Module 1 Lead (Opportunity Posting, Editing & Requisition Governance + Auth/JWT Core)  
> - **Musa Rehan** (`23F-3093`) &mdash; Module 2 Lead (Verified Catalog Explorer, Candidate Applications, Selective Disclosure & Verification Queue)  
> **Live Frontend Showcase:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)  
> **Live Backend API (SnapDeploy):** [https://safehire-secdev-76d03.containers.snapdeploy.app/api/health](https://safehire-secdev-76d03.containers.snapdeploy.app/api/health)  
> **GitHub Repository:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)

[![CI Build & Security Verification](https://github.com/muhammadumarafzaal/safehire-secdev/actions/workflows/deploy.yml/badge.svg)](https://github.com/muhammadumarafzaal/safehire-secdev/actions)
[![Backend Tests](https://img.shields.io/badge/Security%20%26%20Integration%20Tests-43%2F43%20Passed-brightgreen)](./server/test_backend.js)
[![OWASP Top 10](https://img.shields.io/badge/Security-OWASP%20Hardened-emerald)](#-security-architecture--final-activity-8-hardening)
[![Database](https://img.shields.io/badge/Database-SQLite3%20(7%20Tables)-blue)](#-database-schema--backup-artifacts)
[![Authentication](https://img.shields.io/badge/Auth-Bcrypt%20%2B%20HS256%20JWT%20%2B%20JTI%20Revocation-orange)](#-rest-api-documentation)

---

## 📑 Table of Contents
1. [Project Overview](#-project-overview)
2. [System Architecture](#-system-architecture)
3. [Individual Module Ownership & Final Completions](#-individual-module-ownership--final-completions)
4. [Security Architecture & Final Activity 8 Hardening](#-security-architecture--final-activity-8-hardening)
5. [Database Schema & Backup Artifacts](#-database-schema--backup-artifacts)
6. [REST API Documentation](#-rest-api-documentation)
7. [Quick Start & Verification Commands](#-quick-start--verification-commands)
8. [Submission Deliverables (Activities 1–6 & Final Activity 8)](#-submission-deliverables-activities-16--final-activity-8)

---

## 🌟 Project Overview

**SafeHire** is a full-stack university-enterprise recruitment and credential verification portal built under Secure Software Development (SSD) engineering practices:
- **Verified Academic Credentials:** University Placement Officers verify transcripts and sign them with server-side HMAC-SHA256 digests (`POST /api/verifications/:id/sign`).
- **Role-Based Access Control (RBAC) & IDOR Isolation:** Strict Separation of Duties between Student Job Seekers (`m.umar@nu.edu.pk`, `m.musa@nu.edu.pk`) and Placement Officers (`placement.officer@nu.edu.pk`), plus ownership guards preventing horizontal record tampering.
- **Active Data Minimization (GDPR Art. 5):** Raw CNICs are excluded from login/profile payloads (owner-only `GET /api/auth/pii`), and recruiter/officer application views mask student email addresses until mutual interview acceptance (`PATCH /api/applications/:id/accept`).
- **Untrusted Input & File Defense:** Rejects HTML/XSS (`<script>`, `<img onerror=...>`, `<svg onload=...>`), prompt-injection overrides, double extensions (`.exe.pdf`), path traversal (`..`), zero-byte files, and oversized uploads (`> 2 MB`).

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend["Frontend Client (React 18 + Vite)"]
        AppShell["App.jsx (Protected Routing + Session Restore)"]
        M1UI["Module 1 UI: PostOpportunityModule (Create / Edit / Revoke)"]
        M2UI["Module 2 UI: BrowseOpportunitiesModule + ApplicationModal"]
        DashUI["StudentDashboard & OfficerDashboard + AuditDrawer"]
        APIClient["api.js (Bearer JWT + Fail-Closed Error Classification)"]
    end

    subgraph Backend["Express.js REST API (Port 5000)"]
        Middleware["authenticateToken (JTI Blacklist) + requireRole (RBAC)"]
        AuthAPI["/api/auth (Login Rate-Limit, Logout JTI Revoke, /me, /pii)"]
        OppAPI["Module 1: /api/opportunities (GET, POST, PUT, DELETE)"]
        AppAPI["Module 2: /api/applications (GET, POST, PATCH offer/accept, DELETE)"]
        VerifAPI["Module 2: /api/verifications (Role-Partitioned + HMAC Signing)"]
        GovAPI["/api/companies (Vetting) & /api/audit-logs (Telemetry)"]
    end

    subgraph Database["SQLite3 Relational Database (server/safehire.db)"]
        Tables["users | opportunities | applications | verifications | company_vetting | audit_logs | revoked_tokens"]
    end

    AppShell --> APIClient
    M1UI --> APIClient
    M2UI --> APIClient
    DashUI --> APIClient
    APIClient --> Middleware
    Middleware --> AuthAPI
    Middleware --> OppAPI
    Middleware --> AppAPI
    Middleware --> VerifAPI
    Middleware --> GovAPI
    AuthAPI --> Tables
    OppAPI --> Tables
    AppAPI --> Tables
    VerifAPI --> Tables
    GovAPI --> Tables
```

---

## 👥 Individual Module Ownership & Final Completions

* **Muhammad Umar Afzaal (`23F-3106`) — Module 1 & Auth Core:**
  * Completed full CRUD in `PostOpportunityModule.jsx` and `server/routes/opportunities.js` (`GET`, `POST`, `PUT`, `DELETE`).
  * Built Officer Requisition Governance controls in `OfficerDashboard.jsx`.
  * Hardened `App.jsx` (`user = null` default, `/api/auth/me` session verification, `post-job` route guard), server-side JWT `jti` revocation (`POST /api/auth/logout`), and sliding-window login rate limiting (`429`).
* **Musa Rehan (`23F-3093`) — Module 2, Applications & Verifications:**
  * Connected `BrowseOpportunitiesModule.jsx` card and modal actions directly to `ApplicationModal.jsx` and `POST /api/applications`.
  * Connected `StudentDashboard.jsx` to live SQLite applications, withdrawal (`DELETE /api/applications/:id`), and persisted Contact-Unlock (`PATCH /api/applications/:id/offer` & `/accept`).
  * Connected `OfficerDashboard.jsx` and `AuditDrawer.jsx` to live `/api/verifications`, `/api/companies`, `/api/applications`, and `/api/audit-logs`, and enforced horizontal IDOR protections across single-record endpoints.

---

## 🔒 Security Architecture & Final Activity 8 Hardening

| Security Control | Implementation Details |
| :--- | :--- |
| **Session & Logout Revocation** | HS256 JWTs include unique `jti` claims; `POST /api/auth/logout` blacklists the `jti` in `revoked_tokens`, rejecting replayed tokens with `401`. |
| **RBAC & IDOR Enforcement** | `requireRole('placement_officer')` and `requireRole('student')` partition endpoints; ownership guards block cross-student access (`403`) on `/applications/:id` and `/verifications/:id`. |
| **Brute-Force Rate Limiting** | Sliding-window limiter on `POST /api/auth/login` returns `429 Too Many Requests` after repeated failed credential attempts. |
| **XSS & Prompt Injection** | Zero `dangerouslySetInnerHTML`; shared `containsUnsafeHtml` rejects `<script>`, `<img onerror=...>`, `<svg onload=...>`; scanner blocks prompt overrides. |
| **File Upload Screening** | Enforces single-extension `.pdf`/`.docx`, rejects double extensions (`.exe.pdf`), path traversal (`..`), `0`-byte files, and files `> 2.00 MB`. |
| **Fail-Closed Frontend Client** | `src/services/api.js` distinguishes HTTP `400`/`401`/`403`/`429` rejections (`isApiError`) from offline network unreachability so security denials are never masked. |

---

## 🗄️ Database Schema & Backup Artifacts

* **Database Engine:** SQLite3 (`server/safehire.db`) with foreign keys enabled (`PRAGMA foreign_keys = ON`).
* **Schema Script:** [`server/schema.sql`](./server/schema.sql) (7 tables: `users`, `opportunities`, `applications`, `verifications`, `company_vetting`, `audit_logs`, `revoked_tokens`).
* **Deterministic Seeder:** [`server/seed.js`](./server/seed.js) (`npm run server:seed`) — seeds 3 bcrypt-hashed users (2 students + 1 officer), 6 verified opportunities, 4 verification records, 2 multi-student applications, 5 corporate partners, and initial audit events.
* **SQL Backup Dump:** [`server/safehire_backup.sql`](./server/safehire_backup.sql) generated via [`server/export_backup.js`](./server/export_backup.js) (`npm run server:backup`).

---

## 📡 REST API Documentation

| Method | Endpoint | Access / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check, SQLite status, active security controls |
| `POST` | `/api/auth/login` | Public (Rate-Limited) | Credential check, bcrypt verification, HS256 JWT + `jti` issuance |
| `POST` | `/api/auth/logout` | Authenticated | Blacklists current JWT `jti` in `revoked_tokens` |
| `GET` | `/api/auth/me` | Authenticated | Returns active user profile (no `password_hash` or raw `cnic`) |
| `GET` | `/api/auth/pii` | Authenticated (Owner) | Owner-only retrieval of unmasked phone & CNIC |
| `GET` | `/api/opportunities` | Public | **M1:** Filtered catalog query (`category`, `mode`, `search`) |
| `GET` | `/api/opportunities/:id` | Public | **M1:** Single opportunity details |
| `POST` | `/api/opportunities` | Authenticated | **M1:** Validated requisition creation + SHA-256 digest |
| `PUT` | `/api/opportunities/:id` | Officer / Creator | **M1:** Validated requisition update + digest refresh |
| `DELETE` | `/api/opportunities/:id` | Placement Officer | **M1:** Role-restricted opportunity revocation |
| `GET` | `/api/applications` | Authenticated | **M2:** Role-filtered applications (email masked until consent) |
| `GET` | `/api/applications/:id` | Owner / Officer | **M2:** IDOR-protected application lookup |
| `POST` | `/api/applications` | Student Only | **M2:** Submit application with prompt & file screening |
| `PATCH` | `/api/applications/:id/offer` | Placement Officer | **M2:** Extend interview offer |
| `PATCH` | `/api/applications/:id/accept` | Owner Student | **M2:** Accept own offer & persist `contact_revealed = 1` |
| `DELETE` | `/api/applications/:id` | Owner / Officer | **M2:** Withdraw application |
| `GET` | `/api/verifications` | Authenticated | **M2:** Officer sees full queue; student sees only own record |
| `GET` | `/api/verifications/:id` | Owner / Officer | **M2:** IDOR-protected verification lookup |
| `POST` | `/api/verifications/:id/sign` | Placement Officer | **M2:** HMAC-SHA256 academic transcript signature |
| `GET` / `PATCH` | `/api/companies` & `/:id/status` | Auth / Officer | Corporate partner vetting persisted in SQLite |
| `GET` | `/api/audit-logs` | Authenticated | Role-scoped immutable telemetry ledger |

---

## 🚀 Quick Start & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Initialize & seed SQLite database + export SQL backup
npm run server:seed
npm run server:backup

# 3. Run automated security & integration test suite (43/43 tests)
npm test

# 4. Build production frontend bundle
npm run build

# 5. Launch full-stack application locally (2 terminals)
npm run server   # Backend API on http://localhost:5000
npm run dev      # Frontend UI on http://localhost:3000
```

---

## 📑 Submission Deliverables (Activities 1–6 & Final Activity 8)

> **Syllabus Mapping Note:** In our course section, six prior development activities were assigned before Final Activity 8 (Activities 1–4, Activity 5: Secure Coding, Activity 6: Backend Integration; WSES was not assigned). All six prior reports and the Final Activity 8 report have been updated to match the final integrated system.

1. **Final Activity 8 Report:** [`Final_Activity_8_Submission_Document.md`](./Final_Activity_8_Submission_Document.md) &bull; [`SafeHire_Final_Activity_8_Submission_Report.pdf`](./SafeHire_Final_Activity_8_Submission_Report.pdf)
2. **Activity 1 (Frontend Prototype):** [`Activity_1_Submission_Document.md`](./Activity_1_Submission_Document.md) &bull; [`SafeHire_Activity_1_Submission_Report.pdf`](./SafeHire_Activity_1_Submission_Report.pdf)
3. **Activity 2 (Role-Based Prototype):** [`Activity_2_Submission_Document.md`](./Activity_2_Submission_Document.md) &bull; [`SafeHire_Activity_2_Submission_Report.pdf`](./SafeHire_Activity_2_Submission_Report.pdf)
4. **Activity 3 (Individual Modules & Integration):** [`Activity_3_Submission_Document.md`](./Activity_3_Submission_Document.md) &bull; [`SafeHire_Activity_3_Submission_Report.pdf`](./SafeHire_Activity_3_Submission_Report.pdf)
5. **Activity 4 (Dependency Matrix & Failure Analysis):** [`Activity_4_Submission_Document.md`](./Activity_4_Submission_Document.md) &bull; [`SafeHire_Activity_4_Submission_Report.pdf`](./SafeHire_Activity_4_Submission_Report.pdf)
6. **Activity 5 (Secure Coding Implementation):** [`Activity_5_Submission_Document.md`](./Activity_5_Submission_Document.md) &bull; [`SafeHire_Activity_5_Submission_Report.pdf`](./SafeHire_Activity_5_Submission_Report.pdf)
7. **Activity 6 (Backend, SQLite & JWT Auth):** [`Activity_6_Submission_Document.md`](./Activity_6_Submission_Document.md) &bull; [`SafeHire_Activity_6_Submission_Report.pdf`](./SafeHire_Activity_6_Submission_Report.pdf)
8. **Live Verification Screenshots:** [`docs/screenshots/`](./docs/screenshots/) (8 headless Chrome E2E captures)
9. **Database Artifacts:** [`server/safehire.db`](./server/safehire.db), [`server/schema.sql`](./server/schema.sql), [`server/seed.js`](./server/seed.js), [`server/safehire_backup.sql`](./server/safehire_backup.sql)
