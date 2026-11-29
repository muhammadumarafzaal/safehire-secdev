# Secure Software Development (SSD)
## Semester Project — Development Activity 6 Submission (Updated for Final Release)
### Backend Development, Database Integration, Auth, JWT & Technical Documentation

*(Syllabus Alignment Note: In this course section, Backend Integration was assigned as Activity 6 — corresponding to Activity 7 in the Activity 8 Part C syllabus template.)*

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Local Run Commands:**
  - Seed DB: `npm run server:seed`
  - Export SQL Backup: `npm run server:backup` (writes `server/safehire_backup.sql`)
  - Backend API: `npm run server` (Port 5000)
  - Integration & Security Tests: `npm test` (**43 PASSED, 0 FAILED**)
  - Frontend Dev Server: `npm run dev` (Port 3000)

#### Group Members & Module Allocations:
1. **Muhammad Umar Afzaal — Roll No: 23F-3106** — Module 1 (`opportunities.js`, `auth.js`, `middleware/auth.js`)
2. **Musa Rehan — Roll No: 23F-3093** — Module 2 (`applications.js`, `verifications.js`, `companies.js`, `auditLogs.js`)

---

### 2. SQLite Database Schema (`server/schema.sql` & `server/safehire.db`)

The relational SQLite database consists of **7 tables** with foreign-key enforcement (`PRAGMA foreign_keys = ON`):
1. `users`: 3 bcrypt-hashed accounts (2 Students + 1 Placement Officer), masked/unmasked PII fields.
2. `opportunities`: Verified job requisitions, `created_by_id`, SLA constraints, SHA-256 verification digests.
3. `applications`: Student submissions, attached file metadata, `status`, and persisted `contact_revealed` state.
4. `verifications`: Academic credential verification queue, HMAC-SHA256 signatures, and audit block IDs.
5. `company_vetting`: Persisted corporate partner authorization registry (`approved`, `pending_review`, `revoked`).
6. `audit_logs`: Immutable security ledger recording auth events, CRUD operations, signings, unlocks, and blocked RBAC/IDOR/injection attempts.
7. `revoked_tokens`: Server-side JWT `jti` blacklist populated on `POST /api/auth/logout`.

---

### 3. Complete REST API Documentation (16 Endpoints)

| Method | Endpoint | Clearance / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System status, SQLite connectivity, active security controls |
| `POST` | `/api/auth/login` | Public (Rate-Limited) | Bcrypt verification, HS256 JWT + `jti` issuance, minimized user payload |
| `POST` | `/api/auth/logout` | Authenticated | Blacklists active JWT `jti` in `revoked_tokens` table |
| `GET` | `/api/auth/me` | Authenticated | Returns active user profile (without `password_hash` or raw `cnic`) |
| `GET` | `/api/auth/pii` | Authenticated (Self) | Owner-only endpoint returning unmasked phone and CNIC |
| `GET` | `/api/opportunities` | Public | **Module 1 (Umar):** Parameterized search & multi-facet catalog retrieval |
| `GET` | `/api/opportunities/:id` | Public | **Module 1 (Umar):** Single opportunity detail retrieval |
| `POST` | `/api/opportunities` | Authenticated | **Module 1 (Umar):** Validated requisition creation + SHA-256 digest |
| `PUT` | `/api/opportunities/:id` | Officer / Creator | **Module 1 (Umar):** Validated requisition update + digest refresh |
| `DELETE` | `/api/opportunities/:id` | Placement Officer | **Module 1 (Umar):** Role-restricted opportunity revocation |
| `GET` | `/api/applications` | Authenticated | **Module 2 (Musa):** Role-filtered applications (masked email until consent) |
| `GET` | `/api/applications/:id` | Owner / Officer | **Module 2 (Musa):** IDOR-protected single application lookup |
| `POST` | `/api/applications` | Student Only | **Module 2 (Musa):** Prompt-injection scan + strict file validation |
| `PATCH` | `/api/applications/:id/offer` | Placement Officer | **Module 2 (Musa):** Extends interview offer (`interview_offered`) |
| `PATCH` | `/api/applications/:id/accept` | Owner Student Only | **Module 2 (Musa):** Accepts own offer & persists `contact_revealed = 1` |
| `DELETE` | `/api/applications/:id` | Owner / Officer | **Module 2 (Musa):** Withdraws/deletes application |
| `GET` | `/api/verifications` | Authenticated | **Module 2 (Musa):** Officers view all; students isolated strictly to own `roll_no` |
| `GET` | `/api/verifications/:id` | Owner / Officer | **Module 2 (Musa):** IDOR-protected single verification lookup |
| `POST` | `/api/verifications/:id/sign` | Placement Officer | **Module 2 (Musa):** Signs academic transcript with HMAC-SHA256 |
| `GET` / `PATCH` | `/api/companies` & `/:id/status` | Auth / Officer | Corporate partner vetting registry persisted in SQLite |
| `GET` | `/api/audit-logs` | Authenticated | Role-scoped security telemetry ledger |

---

### 4. Security Controls & Automated Test Results

* **Authentication & Session Revocation:** Salted bcrypt (10 rounds), HS256 JWT with `jti`, sliding-window login rate limiter (`429`), server-side logout blacklist (`401` on replay).
* **Authorization & IDOR Prevention:** `requireRole` RBAC middleware + explicit record ownership checks on `/api/applications/:id` and `/api/verifications/:id` returning `403 Forbidden`.
* **Injection & Transport Defense:** 100% parameterized SQLite queries (`?`), strict CORS origin allowlist, CSP & security headers, malformed JSON handler, and sanitized `500` error responses.
* **Automated Verification (`npm test` -> `server/test_backend.js`):** **43 PASSED, 0 FAILED (100% Pass Rate across all 8 test groups)**.
