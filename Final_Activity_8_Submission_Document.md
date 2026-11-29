# Secure Software Development (SSD)
## Semester Project — Final Activity 8 Submission
### Final Project Completion, Security Testing, and Validation

---

### 1. Project & Team Metadata

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Course & Institution:** Secure Software Development (SSD) — FAST-NUCES, Lahore Campus (Fall 2026)
* **GitHub Repository:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)
* **Live Frontend Showcase:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)
* **Database Artifacts:** `server/safehire.db` (SQLite3 binary), `server/schema.sql`, `server/seed.js`, `server/export_backup.js`, `server/safehire_backup.sql`
* **Automated Security Test Suite:** `npm test` (`server/test_backend.js` — **43 PASSED, 0 FAILED**)

#### Group Members & Module Ownership
1. **Muhammad Umar Afzaal (Roll No: 23F-3106)** — **Module 1 Lead** (*Opportunity Posting, Editing & Requisition Governance* + Auth/JWT/RBAC Middleware)
2. **Musa Rehan (Roll No: 23F-3093)** — **Module 2 Lead** (*Browse Catalog, Candidate Applications, Selective Disclosure & Academic Verification* + Student/Officer Integration)

---

### 2. PART A — Individual Module Review & Completed Development Work

#### 2.1 Incomplete Features & Integration Gaps Identified During Code Audit
1. **Module 2 Stubbed Apply Workflow (`BrowseOpportunitiesModule.jsx`):** Clicking *Apply* on catalog cards or *Submit Verified Application* inside the Inspection Modal only emitted a mock toast instead of opening `ApplicationModal.jsx` and persisting to `POST /api/applications`.
2. **Missing Update & Delete Operations in UI (`PostOpportunityModule.jsx`, `OfficerDashboard.jsx`):** `DELETE /api/opportunities/:id` existed on the backend and in `api.js` without any UI trigger, and `PUT /api/opportunities/:id` did not exist at all.
3. **Hardcoded Dashboard State (`StudentDashboard.jsx`, `OfficerDashboard.jsx`):**
   * `StudentDashboard` hardcoded `applicationsCount = 4`, local-only `offerState`, duplicate `JOBS_DATA`, and Umar's email/phone/CNIC rather than fetching live records from SQLite.
   * `OfficerDashboard` never called `api.getVerifications()` on mount, stored corporate partner approvals only in React state, lacked a candidate applications review table, and hardcoded its audit telemetry list.
   * `AuditDrawer` only displayed static `0x8F22A` text rather than selected records or live `audit_logs`.
4. **Unauthenticated Auto-Login & Missing Route Guard (`App.jsx`):** App initialized `user` to `DEMO_USERS.student` without any JWT in `sessionStorage`, and `post-job` was unguarded for logged-out visitors.

#### 2.2 Completed Development Work by Member
* **Muhammad Umar Afzaal (23F-3106 — Module 1 & Auth Core):**
  * Added `PUT /api/opportunities/:id` with full server-side validation, ownership/officer RBAC check, and digest regeneration (`server/routes/opportunities.js`).
  * Implemented inline **Edit** (`PUT`) and **Revoke** (`DELETE`) controls in `PostOpportunityModule.jsx` and a **Manage Active Verified Opportunities** table in `OfficerDashboard.jsx`.
  * Removed auto-login without JWT in `App.jsx` (`user = null` default, session verification via `GET /api/auth/me` on load) and added protected route guarding to `post-job`.
  * Built `POST /api/auth/logout` with `revoked_tokens` SQLite JTI blacklist and sliding-window brute-force rate limiting (`429`) on `/api/auth/login`.
* **Musa Rehan (23F-3093 — Module 2, Applications & Verifications):**
  * Wired `BrowseOpportunitiesModule.jsx` card and modal actions directly to `ApplicationModal.jsx` + `POST /api/applications`, with login redirect and Officer RBAC `403` boundary dialog.
  * Connected `StudentDashboard.jsx` to live `GET /api/applications` and `GET /api/verifications`, added **My Submitted Applications** with withdrawal (`DELETE /api/applications/:id`), and persisted the **Contact-Unlock Lifecycle** (`PATCH /api/applications/:id/offer` -> `PATCH /api/applications/:id/accept` setting `contact_revealed = 1`).
  * Connected `OfficerDashboard.jsx` to live `GET /api/verifications`, `GET/PATCH /api/companies` (`company_vetting` SQLite table), `GET /api/applications`, and `GET /api/audit-logs`, plus dynamic `AuditDrawer.jsx`.
  * Added second student account (`m.musa@nu.edu.pk`, `23F-3093`) to `seed.js` for multi-user verification and horizontal IDOR testing.

---

### 3. PART B — Security Testing, Identified Weaknesses & Corrections

#### 3.1 Security Test Cases (Authentication, Authorization, IDOR, Input & Application Security)

| Test ID | Activity 8 Check | Test Action / Payload | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **SEC-01** | Task 1.1: Unauthenticated access | `GET /api/auth/me`, `POST /api/opportunities`, `GET /api/verifications` without token; navigate to `/dashboard` & `/post-job` logged out | Server returns `401 Unauthorized`; UI redirects to Sign In | Server returned `401`; UI redirected unauthenticated visitor to Sign In | **PASS** |
| **SEC-02** | Task 1.2: Invalid / Modified JWT | Send `Authorization: Bearer <tampered_token>` to `/api/auth/me` | Server rejects signature with `403 Forbidden` | Rejected with `403 Forbidden` (*Cryptographic token signature verification failed*) | **PASS** |
| **SEC-03** | Task 1.3: Role restriction (RBAC) | Student JWT calls `POST /api/verifications/REQ-3093/sign`, `DELETE /api/opportunities/JOB-01`, `PATCH /api/companies/COMP-05/status`; Officer calls `POST /api/applications` | All unauthorized cross-role actions blocked with `403 Forbidden` | All 4 cross-role invocations blocked with `403 Forbidden`; UI renders `AccessDeniedModal` | **PASS** |
| **SEC-04** | Task 1.4: Horizontal IDOR | Student 1 (`23F-3106`) requests `GET/DELETE /api/applications/APP-102` or `GET /api/verifications/REQ-3093`; Student 2 attempts `PATCH /api/applications/APP-101/accept` | Cross-user record access/mutation rejected with `403 Forbidden` | All cross-user IDOR attempts rejected with `403` and logged (`IDOR_ACCESS_BLOCKED`) | **PASS** |
| **SEC-05** | Task 1.5: Logout termination | Log in -> verify `/api/auth/me` (200) -> `POST /api/auth/logout` -> replay same JWT on `/api/auth/me` | Logout blacklists JWT `jti`; replaying token rejected (`401`) | `POST /api/auth/logout` returned `200`; replayed JWT rejected with `401 Session Revoked` | **PASS** |
| **SEC-06** | Task 2.1: Empty / Long / Bounds | Submit empty title, 1000+ char desc, stipend `1000`, CGPA `5.5` | Client & server reject with `400 Validation Failed` | Rejected client-side and server-side (`400`) with field errors | **PASS** |
| **SEC-07** | Task 2.2: HTML / XSS payloads | Submit `<script>alert(1)</script>` & `<img src=x onerror=alert(1)>` in Module 1 & Module 2; test search XSS | Reject form payloads (`400`); sanitize/escape search output; zero script execution | Form payloads rejected (`400`); search stripped `<>{}\`; zero JS execution in Chrome | **PASS** |
| **SEC-08** | Task 2.3: Non-destructive SQLi | Search `' OR '1'='1'; DROP TABLE users;--`; Login `admin' OR 1=1 --` | Parameterized queries prevent injection; `users` table remains intact | Handled safely with zero SQL error; 3 users remain intact in SQLite | **PASS** |
| **SEC-09** | Task 2.4: Unsupported/oversized files | Submit `payload.exe`, `resume.exe.pdf`, `empty.pdf` (0 B), `scan.pdf` (7.5 MB) | Rejected by client modal and backend `POST /api/applications` (`400`) | All 4 invalid file cases blocked in modal and rejected (`400`) by server | **PASS** |
| **SEC-10** | Task 2.5: Sensitive data & Rate Limit | Inspect `localStorage`/`sessionStorage`, `/login` JSON, officer app list, and 10 failed logins | Zero passwords/raw CNIC exposed; masked officer email; `429` after 8 fails | Only JWT in `sessionStorage`; raw CNIC/password absent; masked email; `429` enforced | **PASS** |

#### 3.2 Identified Security Weaknesses & Corrective Measures (Part B Task 3)

1. **Weakness 1 — Missing Server-Side Token Revocation on Logout (`server/routes/auth.js`, `server/middleware/auth.js`)**
   * **Discovery:** Testing Part B Task 1.5 revealed `clearAuthSession()` only deleted the token from `sessionStorage`; replaying the captured JWT against `/api/auth/me` continued returning `200 OK`.
   * **Security Impact:** Compromised or residual tokens remain valid for up to 24 hours after user logout.
   * **Corrective Action:** Issued unique `jti` UUIDs on every JWT, created `revoked_tokens` table, added `POST /api/auth/logout`, and updated `authenticateToken` to reject revoked tokens with `401 Unauthorized`.

2. **Weakness 2 — Horizontal IDOR / Excessive Data Exposure on `/api/verifications` & Missing Record Ownership (`server/routes/verifications.js`, `server/routes/applications.js`)**
   * **Discovery:** Inspecting Part B Task 1.3–1.4 checks showed `GET /api/verifications` returned every student's CGPA and private `academic_notes` to any authenticated student, and per-record endpoints lacked ownership checks.
   * **Security Impact:** Any logged-in student could enumerate peers' academic records (horizontal privilege escalation).
   * **Corrective Action:** Scoped `GET /api/verifications` for `student` role to `WHERE roll_no = ?`, added `GET /api/verifications/:id`, `GET /api/applications/:id`, `PATCH /api/applications/:id/accept`, and `DELETE /api/applications/:id` with strict ownership verification (`403 Forbidden` + audit log on violation).

3. **Weakness 3 — Frontend Error Swallowing Masked Backend 401/403/400 Decisions (`src/services/api.js`, `PostOpportunityModule.jsx`, `ApplicationModal.jsx`, `OfficerDashboard.jsx`)**
   * **Discovery:** Testing unauthenticated/unauthorized calls from the UI showed `catch (err)` blocks caught HTTP `401`/`403`/`400` responses and executed the local offline fallback, falsely showing green success toasts.
   * **Security Impact:** Bypassed UI awareness of server-side security rejections, letting unauthenticated or unauthorized users believe restricted actions succeeded.
   * **Corrective Action:** Added `err.isApiError` vs `err.isNetworkOffline` classification in `api.js`; updated all UI handlers to surface `400`/`401`/`403` errors directly and restrict offline fallback strictly to offline static hosting.

4. **Weakness 4 — Plaintext Demo Passwords & Unnecessary Raw CNIC in Client State/Auth Payloads (`src/data/demoUsers.js`, `server/routes/auth.js`, `server/routes/verifications.js`)**
   * **Discovery:** Reviewing client bundles and `/api/auth/login` JSON payloads (Part B Task 2.5) found plaintext passwords inside `DEMO_USERS` and unconditional raw `cnic` fields in `/login` & `/me` responses, plus hardcoded institutional key literals in `verifications.js`.
   * **Security Impact:** Unnecessary credential and KYC PII exposure in JS memory and HTTP responses.
   * **Corrective Action:** Removed `password` properties from `DEMO_USERS`, cleared password input state immediately after login, removed raw `cnic` from `/login` and `/me` responses (introducing owner-only `GET /api/auth/pii`), and moved signing/JWT secrets to environment variables (`JWT_SECRET`, `INSTITUTIONAL_SIGNING_SECRET`).

5. **Weakness 5 — Incomplete XSS Pattern Validation & File-Upload Edge-Case Bypass (`server/routes/opportunities.js`, `server/routes/applications.js`)**
   * **Discovery:** Fuzzing Part B Task 2.2 & 2.4 inputs revealed server validation missed `<img onerror=...>`, `<svg onload=...>`, `company`/`tags` HTML checks, double extensions (`resume.exe.pdf`), path traversal (`..`), and `0`-byte files (`if (resumeFileSize && ...)` skipped `0` as falsy).
   * **Security Impact:** Event-handler payloads, suspicious filenames, and empty files could pass server validation.
   * **Corrective Action:** Added shared `containsUnsafeHtmlOrXss` validation across all text fields, strict filename regex (`SAFE_FILENAME_REGEX` + `DOUBLE_EXEC_EXT_REGEX`), and explicit `size <= 0 || size > 2MB` checks on both client and server.

6. **Weakness 6 — Missing Login Rate Limiting, Wildcard CORS & Predictable IDs (`server/routes/auth.js`, `server/server.js`)**
   * **Discovery:** Code review of server endpoints showed no rate limiter on `/api/auth/login`, `cors({ origin: '*' })`, and `Math.random()` ID generation.
   * **Security Impact:** Vulnerable to credential stuffing, unrestricted cross-origin API requests, and ID collisions.
   * **Corrective Action:** Implemented sliding-window failed-login rate limiter (`429`), restricted CORS to an explicit origin allowlist, added `Content-Security-Policy` + malformed JSON sanitization, and switched ID generation to `crypto.randomBytes`.

---

### 4. PART C — Updated Activities (1–6) & Syllabus Alignment Note

* **Syllabus Mapping Note:** In our section, the instructor assigned 6 development activities prior to Final Activity 8 (`Project Activity 5.pdf` = Basic Secure Coding Implementation; `SSD Activity 6.pdf` = Backend Development & Integration; no WSES activity was assigned). Accordingly, all 6 prior activity reports (`Activity_1_Submission_Document.md` through `Activity_6_Submission_Document.md` and `SafeHire_Activity_1_Submission_Report.pdf` through `SafeHire_Activity_6_Submission_Report.pdf`) have been reviewed and updated to match the final integrated codebase:
  1. **Activity 1:** Updated Frontend Prototype & Protected Navigation (`SafeHire_Activity_1_Submission_Report.pdf`)
  2. **Activity 2:** Updated Role-Based Interfaces, Bcrypt Accounts & Server-Enforced RBAC (`SafeHire_Activity_2_Submission_Report.pdf`)
  3. **Activity 3:** Updated Individual Modules (M1 CRUD + M2 Catalog/Applications) & Integration (`SafeHire_Activity_3_Submission_Report.pdf`)
  4. **Activity 4:** Updated Full-Stack Service Dependency Matrix, Graph & Failure Analysis (`SafeHire_Activity_4_Submission_Report.pdf`)
  5. **Activity 5 (Syllabus Item 6):** Updated Secure Coding Implementation & Hardening (`SafeHire_Activity_5_Submission_Report.pdf`)
  6. **Activity 6 (Syllabus Item 7):** Updated Backend, SQLite Schema, JWT, Authorization & Technical Docs (`SafeHire_Activity_6_Submission_Report.pdf`)

---

### 5. Live Verification Screenshots (`docs/screenshots/`)

1. `01_home_overview.png` — Unauthenticated platform overview & module navigation
2. `02_login_password_strength.png` — Protected route redirect & `password_strength_helper.js` live evaluation
3. `03_student_portal_rbac_403.png` — Student Portal triggering real backend `403 Forbidden` on transcript signing
4. `04_module2_file_validation_rejected.png` — Module 2 `ApplicationModal` rejecting `.exe` upload
5. `05_module2_prompt_injection_blocked.png` — Module 2 `ApplicationModal` blocking prompt-injection payload
6. `06_module1_xss_validation_blocked.png` — Module 1 rejecting `<script>` & `<img onerror=...>` XSS payloads
7. `07_module1_post_persisted.png` — Module 1 persisting new requisition with `0xVER-7593` digest to SQLite
8. `08_officer_console_signed_and_telemetry.png` — Placement Officer Console signing transcripts & displaying live SQLite telemetry
