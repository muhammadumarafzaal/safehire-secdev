# Secure Software Development (SSD)
## Semester Project — Development Activity 3 Submission (Updated for Final Release)
### Individual Module Development & Full-Stack Integration

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Group Members & Module Allocation:**
  1. **Muhammad Umar Afzaal — Roll No: 23F-3106**
     * **Assigned Module (Module 1):** **Opportunity Posting, Editing & Requisition Governance** (`src/pages/PostOpportunityModule.jsx`, `server/routes/opportunities.js`, plus Officer Requisition Management in `OfficerDashboard.jsx`)
  2. **Musa Rehan — Roll No: 23F-3093**
     * **Assigned Module (Module 2):** **Verified Catalog Explorer, Candidate Applications & Academic Verification** (`src/pages/BrowseOpportunitiesModule.jsx`, `src/components/ApplicationModal.jsx`, `server/routes/applications.js`, `server/routes/verifications.js`, plus Student/Officer verification integration)

---

### 2. Module 1 Completion & Integration (Muhammad Umar Afzaal — 23F-3106)

* **Implemented Capabilities:**
  1. **Create Requisition (`POST /api/opportunities`):** Authenticated requisition submission with client + server validation, anti-XSS checks (`containsUnsafeHtml`), Fair-Stipend SLA (PKR 30,000–500,000), CGPA bounds (2.00–4.00), and SHA-256 verification digest (`0xVER-...`).
  2. **Update Requisition (`PUT /api/opportunities/:id`):** Added full edit workflow directly in `PostOpportunityModule.jsx` allowing Placement Officers or the original creator to update title, stipend, CGPA cutoff, tags, or description and regenerate the cryptographic digest in SQLite.
  3. **Revoke / Delete Requisition (`DELETE /api/opportunities/:id`):** Exposed role-restricted revocation controls in both `PostOpportunityModule.jsx` and `OfficerDashboard.jsx` (`requireRole('placement_officer')`).
  4. **Security & Error Handling Fixes:** Protected `post-job` route when logged out; prevented `PostOpportunityModule` from masking `400`/`401`/`403` backend rejections behind local fallback state; replaced `Math.random()` IDs with `crypto.randomBytes`.

---

### 3. Module 2 Completion & Integration (Musa Rehan — 23F-3093)

* **Implemented Capabilities:**
  1. **Catalog Search & Multi-Facet Filter (`BrowseOpportunitiesModule.jsx`):** Real-time search across title, company, description, and skill tags with 50-char length guard, character sanitization, domain/mode/stipend filters, and Cryptographic Proof Inspection Modal.
  2. **End-to-End Application Submission:** Connected both card **"Apply Safely"** and modal **"Open Verified Application Form"** triggers directly to `ApplicationModal.jsx` and `POST /api/applications` (fixing the earlier stub toast!). Enforces login for unauthenticated users and blocks Placement Officers via `AccessDeniedModal`.
  3. **Applications Lifecycle & Selective Disclosure (`applications.js` & `StudentDashboard.jsx`):** Added live SQLite application tracking, interview offer extension (`PATCH /api/applications/:id/offer`), persisted mutual-consent contact unlock (`PATCH /api/applications/:id/accept`), and candidate withdrawal (`DELETE /api/applications/:id`).
  4. **Verification Queue & IDOR Hardening (`verifications.js` & `OfficerDashboard.jsx`):** Wired `OfficerDashboard` to live `GET /api/verifications` and `POST /api/verifications/:id/sign`; fixed horizontal IDOR so students see only their own verification record.

---

### 4. Cross-Module Integration Verification

| Test Flow | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :---: |
| Post opportunity in Module 1 (`POST /api/opportunities`) -> Browse in Module 2 | Newly posted job appears immediately in Module 2 & SQLite | Persisted with `0xVER-7593` and appeared in Module 2 & Officer Console | **PASS** |
| Edit or Revoke opportunity in Module 1 / Officer Console | Updates/deletes record in SQLite and syncs across UI | Updated via `PUT` and deleted via `DELETE` cleanly | **PASS** |
| Click Apply Safely in Module 2 -> submit via `ApplicationModal` | Validates file & notes, blocks injection/XSS, stores in SQLite | Persisted valid `.pdf`/`.docx`, blocked `.exe` & prompt injection | **PASS** |
| Accept Interview Offer in Student Portal | Persists `contact_revealed = 1` and logs `CONTACT_DISCLOSURE_ACCEPTED` | State updated in SQLite and reflected in Officer view | **PASS** |
