# Secure Software Development (SSD)
## Semester Project — Development Activity 4 Submission (Updated for Final Release)
### Dependency Mapping and Failure Analysis

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Group Members:**
  1. **Muhammad Umar Afzaal — Roll No: 23F-3106**
  2. **Musa Rehan — Roll No: 23F-3093**

---

### Part 1 — Final System Components (Full-Stack Architecture)

| Symbol | Component Name | Main Responsibility |
| :--- | :--- | :--- |
| **C1** | **Authentication, JWT & RBAC Service** | Handles bcrypt credential verification (`POST /api/auth/login`), login rate limiting, HS256 JWT + `jti` issuance, server-side logout revocation (`POST /api/auth/logout`), owner-scoped PII (`GET /api/auth/pii`), and `authenticateToken` / `requireRole` middleware. |
| **C2** | **SQLite Database & Shared Security Utilities** | Foundational persistence and security layer (`server/safehire.db`, `server/db.js`, `server/utils/security.js`, `src/data/opportunitiesData.js`) hosting 7 tables (`users`, `opportunities`, `applications`, `verifications`, `company_vetting`, `audit_logs`, `revoked_tokens`) plus HTML/XSS validation and sanitization helpers. |
| **C3** | **Module 1: Opportunity Posting & Governance** | Requisition UI (`PostOpportunityModule.jsx`) and REST controller (`server/routes/opportunities.js`) supporting validated Create (`POST`), Update (`PUT`), Filtered Read (`GET`), and Officer-only Revocation (`DELETE`). |
| **C4** | **Module 2: Catalog, Applications & Verification** | Explorer UI (`BrowseOpportunitiesModule.jsx`), `ApplicationModal.jsx`, and REST controllers (`applications.js`, `verifications.js`) with file validation, prompt-injection scanning, horizontal IDOR isolation, HMAC transcript signing, and mutual-consent contact unlock. |
| **C5** | **App Orchestrator & API Service Layer** | Central React orchestrator (`App.jsx`) and HTTP client (`src/services/api.js`) managing route protection (`dashboard`, `post-job`), JWT persistence/re-validation, and cross-module state synchronization. |
| **C6** | **Navigation, Dashboards & Audit UI Layer** | Role-aware `Navbar.jsx`, `StudentDashboard.jsx`, `OfficerDashboard.jsx`, `AccessDeniedModal.jsx`, `AuditDrawer.jsx`, and `Toast.jsx` backed by `tokens.css`. |

---

### Part 2 & 3 — Direct Dependencies & Updated 6x6 Matrix

Reading: Row component **depends on** Column component (`1` = direct dependency, `0` = none).

| Row / Column | **C1** | **C2** | **C3** | **C4** | **C5** | **C6** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1 (Auth & RBAC)** | 0 | 1 | 0 | 0 | 0 | 0 |
| **C2 (DB & Shared Utils)** | 0 | 0 | 0 | 0 | 0 | 0 |
| **C3 (Module 1)** | 1 | 1 | 0 | 0 | 1 | 0 |
| **C4 (Module 2)** | 1 | 1 | 0 | 0 | 1 | 0 |
| **C5 (App & API Layer)** | 1 | 1 | 0 | 0 | 0 | 1 |
| **C6 (Dashboards & UI)** | 0 | 1 | 0 | 1 | 1 | 0 |

* **Inbound Dependencies (Column Sums):** `C1: 3`, **`C2: 5`** (every other component depends on C2), `C3: 0`, `C4: 1`, `C5: 3`, `C6: 1`.
* **Outbound Dependencies (Row Sums):** `C1: 1`, **`C2: 0`** (leaf node), `C3: 3`, `C4: 3`, `C5: 3`, `C6: 3`.

---

### Part 4 & 5 — Failure Scenarios & Critical Component

* **Most Critical Component:** **C2 — SQLite Database & Shared Security Utilities** (5 direct inbound dependents; 0 outbound dependencies). If C2 fails, authentication (`C1`), all CRUD endpoints (`C3`, `C4`), session restoration (`C5`), and validation/audit telemetry (`C6`) collapse or fail closed.
* **Second Failure Scenario:** **C1 — Authentication, JWT & RBAC Service**. All protected endpoints (`C3` POST/PUT/DELETE, `C4` applications/verifications, `C5` `/api/auth/me`) depend directly on C1; C1 failure blocks logins, token validation, and RBAC authorization while public `GET /api/opportunities` remains safely readable.

---

### Part 6 — Implemented Failure-Handling Strategy

1. **Fail-Closed Error Distinction (`src/services/api.js`):** Real HTTP rejections (`400`, `401`, `403`, `429`) throw `isApiError = true` so security boundaries never fail open.
2. **True Offline Graceful Degradation:** Only when the backend server is unreachable (`isNetworkOffline = true`, e.g., static GitHub Pages showcase), read-only catalog views degrade cleanly to `INITIAL_OPPORTUNITIES` while protected mutations remain gated by UI authentication/RBAC checks.
3. **Database Backup & Recovery:** `server/safehire_backup.sql` and deterministic `npm run server:seed` enable instant schema and seed recovery if `server/safehire.db` is corrupted or lost.
4. **Sanitized 500 Responses:** Global Express error handler in `server/server.js` logs internal errors server-side and returns generic JSON without exposing SQL schema or stack traces.

---

### Part 7 — Updated Dependency Graph

```mermaid
graph TD
    C1["C1: Auth, JWT & RBAC Service"]
    C2["C2: SQLite DB & Shared Security Utils"]
    C3["C3: Module 1 - Post & Govern Opportunities"]
    C4["C4: Module 2 - Catalog, Apps & Verification"]
    C5["C5: App Orchestrator & API Service Layer"]
    C6["C6: Dashboards, Navbar & Audit UI"]

    C1 --> C2
    C3 --> C1
    C3 --> C2
    C3 --> C5
    C4 --> C1
    C4 --> C2
    C4 --> C5
    C5 --> C1
    C5 --> C2
    C5 --> C6
    C6 --> C2
    C6 --> C4
    C6 --> C5
```
