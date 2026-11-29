# Secure Software Development (SSD)
## Semester Project — Development Activity 1 Submission (Updated for Final Release)

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Group Members:**
  1. Muhammad Umar Afzaal — Roll No: **23F-3106**
  2. Musa Rehan — Roll No: **23F-3093**
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Course:** Secure Software Development (SSD)
* **Primary User Role:** **Student Job Seeker**
  * *Rationale (Task 4):* The primary stakeholder who suffers most from resume fabrication and predatory recruiter scraping is the student. The interface is engineered around the student's need to verify academic credentials, view anonymized job matches, control contact disclosure through a persisted state machine, and apply safely without leaking PII.

---

### 2. Live Website & Repository

* **Public URL:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)
* **Repository URL:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)
* **Local Development Commands:** `npm run server` (Backend on `:5000`) & `npm run dev` (Frontend on `:3000`)
* **Technology Stack:** React 18, Vite, Lucide React, Senior Product Editorial Design System (`tokens.css`), Express.js, SQLite3 (`server/safehire.db`).

---

### 3. Developed Pages & Navigation Architecture (Updated)

1. **Page 1 — Home / Overview Page (`src/pages/HomePage.jsx`):**
   * **Project/System Name & Purpose:** Clear articulation of SafeHire's mission to eliminate resume fabrication, predatory scraping, and prompt-injection attacks.
   * **Core System Controls:** Concrete breakdowns of RBAC Separation of Duties, Data Minimization & PII Masking, and Untrusted Input Defense.
   * **Navigation & Call to Actions:** Solid 56px pine nav bar (`#0B2B27`) linking Overview, Role Dashboard (when authenticated), Browse Catalog (Module 2), Post Opportunity (Module 1), and Sign In / Switch Role.
2. **Page 2 — Secure Login / User Entry Page (`src/pages/LoginPage.jsx`):**
   * **Role Selector & Classroom Evaluation Accounts:** Supports Student Job Seeker (`m.umar@nu.edu.pk`, `m.musa@nu.edu.pk`) and Placement Officer (`placement.officer@nu.edu.pk`) with real backend JWT authentication.
   * **Show/Hide Password & Live Strength Checker:** Integrates instructor-provided `password_strength_helper.js` with real-time scoring (0–6) and Weak/Moderate/Strong feedback.
   * **Data Minimization Consent & Clean Storage:** Passwords are never stored in browser storage or React user state.
3. **Page 3 — Role-Segregated Dashboards (`src/pages/DashboardPage.jsx`, `StudentDashboard.jsx`, `OfficerDashboard.jsx`):**
   * **Protected Routing (`src/App.jsx`):** Application starts unauthenticated (`user = null`), verifies any stored JWT via `GET /api/auth/me`, and redirects unauthenticated visitors from protected routes (`dashboard`, `post-job`) back to Sign In.
   * **Student Portal (`StudentDashboard.jsx`):** Profile header with verified badge, live application count from SQLite, persisted 4-step Contact-Unlock Stepper (`PATCH /api/applications/:id/accept`), owner-only PII view toggle (`GET /api/auth/pii`), RBAC 403 boundary test, and application withdrawal.
   * **Placement Officer Console (`OfficerDashboard.jsx`):** Transcript verification queue (`POST /api/verifications/:id/sign`), opportunity governance (`DELETE /api/opportunities/:id`), candidate application review (`PATCH /api/applications/:id/offer`), corporate vetting (`PATCH /api/companies/:id/status`), and live audit telemetry (`GET /api/audit-logs`).
4. **Pages 4 & 5 — Integrated Module 1 (`PostOpportunityModule.jsx`) & Module 2 (`BrowseOpportunitiesModule.jsx`):**
   * Full Create/Read/Update/Delete requisition workflow (Module 1) and searchable, filterable catalog connected directly to `ApplicationModal` (Module 2).

---

### 4. JavaScript / React Interactions (Task 2)

1. **Dynamic Search & Multi-Facet Filter Engine:** Real-time filtering across job titles, companies, work modes, stipend SLAs, and skill tags with search query sanitization.
2. **Persisted Mutual-Consent Contact-Unlock State Machine:** Interactive 4-step Stepper backed by SQLite (`PATCH /api/applications/:id/accept`), unlocking email/phone only after explicit student confirmation.
3. **Show/Hide Password & Live Strength Evaluation:** Uses `window.checkPasswordStrength(password)` with segmented bar and guidance text.
4. **Untrusted Input / Prompt-Injection & XSS Guardrail:** Intercepts prompt injection overrides and HTML/XSS payloads on both client and server.
5. **Verifiable Audit Drawer (`AuditDrawer.jsx`) & Toast Stack:** Slide-over cryptographic record viewer displaying live database audit events alongside SHA-256 verification proofs.

---

### 5. Security-Aware Design Principles Applied

* **Data Minimization & Confidentiality:** Personal contact details (phone, email, CNIC) remain masked by default; raw CNIC is excluded from login tokens and retrieved only via owner-scoped `/api/auth/pii`.
* **Integrity (Tamper-Evidence):** Academic transcripts and job postings carry server-generated SHA-256 / HMAC digests anchored in `audit_logs`.
* **Fail-Safe Defaults & Protected Navigation:** Sessions start unauthenticated (`user = null`); protected routes redirect to login; logout revokes JWTs on the server.

---

### 6. Testing & Verification Summary

* **Final Verification:** All navigation paths (Overview, Sign In, Student Portal, Officer Console, Module 1 Post Opportunity, Module 2 Browse Catalog, Audit Drawer) verified in live headless Google Chrome against the Express + SQLite backend with zero runtime exceptions.
