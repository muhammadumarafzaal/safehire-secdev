# Secure Software Development (SSD)
## Semester Project — Development Activity 2 Submission (Updated for Final Release)
### Role-Based Functional Prototype

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Group Members:**
  1. Muhammad Umar Afzaal — Roll No: **23F-3106**
  2. Musa Rehan — Roll No: **23F-3093**
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Live Website URL:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)
* **Repository URL:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)
* **Local Run Commands:** `npm run server` (Backend `:5000`) & `npm run dev` (Frontend `:3000`)

---

### Part 1 & 2 — User Roles & Capabilities

1. **Role 1: Student Job Seeker**
   * View verified academic credentials and SHA-256 verification digest (`GET /api/verifications` scoped strictly to own `roll_no`).
   * Explore, search, and submit validated applications (`POST /api/applications`) or withdraw applications (`DELETE /api/applications/:id`).
   * Accept interview offers (`PATCH /api/applications/:id/accept`) to unlock contact disclosure and toggle owner-only PII preview (`GET /api/auth/pii`).
2. **Role 2: University Placement Officer**
   * Cryptographically sign pending student transcripts (`POST /api/verifications/:id/sign` — officer-only).
   * Manage active requisitions (`PUT /api/opportunities/:id`, `DELETE /api/opportunities/:id`) and extend interview offers (`PATCH /api/applications/:id/offer`).
   * Vet corporate recruiter partnerships (`PATCH /api/companies/:id/status`) and monitor live SQLite audit telemetry (`GET /api/audit-logs`).

---

### Part 3 & 4 — Seeded Accounts & Functional Login (`LoginPage.jsx`)

* Three accounts are seeded in SQLite (`server/seed.js`) using **salted bcrypt (10 rounds)**; plaintext passwords are **never** included in `src/data/demoUsers.js` profile objects or React `user` state:
  1. **Student 1:** Muhammad Umar Afzaal (`m.umar@nu.edu.pk`, Roll No `23F-3106`)
  2. **Student 2:** Musa Rehan (`m.musa@nu.edu.pk`, Roll No `23F-3093`)
  3. **Placement Officer:** Dr. Tariq Mahmood (`placement.officer@nu.edu.pk`, Officer ID `PO-FAST-092`)
* Login authenticates via `POST /api/auth/login`, issues a signed HS256 JWT with unique `jti`, and clears the password input immediately upon success.

---

### Part 5, 6 & 7 — Role-Segregated Dashboards & Protected Operations

* **`StudentDashboard.jsx`:** Displays live applications from SQLite, persisted Contact-Unlock Stepper, owner-only PII toggle (`GET /api/auth/pii`), and the **Role Boundary Protection Test** button which calls `POST /api/verifications/REQ-3093/sign` and renders the **403 Forbidden Access Denied Modal** backed by real HTTP `403` rejection.
* **`OfficerDashboard.jsx`:** Displays live verification queue (`GET /api/verifications`), requisition governance (`DELETE /api/opportunities/:id`), candidate application offer review (`PATCH /api/applications/:id/offer`), persisted corporate vetting (`PATCH /api/companies/:id/status`), and live audit telemetry (`GET /api/audit-logs`).
* **Cross-Role & IDOR Protections:**
  * Students attempting transcript signing, opportunity deletion, or company vetting receive `403 Forbidden`.
  * Placement Officers attempting student job application submission receive `403 Forbidden`.
  * Students attempting to read/modify another student's application or verification record (`APP-102`, `REQ-3093`) receive `403 Forbidden`.

---

### Part 8 & 9 — Data Minimization & Server-Backed Logout

* **Data Minimization:** Login and `/me` responses omit raw `cnic`; officer application feeds mask `studentEmail` (`m.•••••@nu.edu.pk`) until the student accepts an interview offer (`contact_revealed = 1`).
* **Logout:** Clicking Logout invokes `POST /api/auth/logout` (blacklisting the JWT `jti` in `revoked_tokens`), clears `sessionStorage`, resets `user` to `null`, and redirects to Sign In. Any replay of the logged-out JWT returns `401 Unauthorized`.

---

### Part 10 — Verification Summary

| Test Case | Outcome |
| :--- | :--- |
| Student login & Student Portal (`GET /api/applications`, own verification) | **PASS** |
| Placement Officer login & Officer Console (`GET /api/verifications`, signing, vetting) | **PASS** |
| Student attempts Officer operations (`sign`, `DELETE opportunity`, `PATCH company`) | **PASS (403 Forbidden enforced on server + UI)** |
| Officer attempts Student application submission (`POST /api/applications`) | **PASS (403 Forbidden enforced on server + UI)** |
| Logout (`POST /api/auth/logout`) + replay attempt | **PASS (Session terminated; replay rejected 401)** |
