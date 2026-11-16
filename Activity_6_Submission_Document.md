# Secure Software Development (SSD)
## Semester Project — Development Activity 6 Submission
### Backend Development and Integration of Existing Semester Project

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Course:** Secure Software Development (SSD)
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Semester:** Fall 2026
* **Live Deployment URL:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)
* **GitHub Repository URL:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)
* **Local Run Commands:** 
  - Backend API: `npm run server` (Port 5000)
  - Database Seeding: `npm run server:seed`
  - Integration Test Suite: `npm test` (Runs `server/test_backend.js`)
  - Frontend Dev Server: `npm run dev` (Port 3000)

#### Group Members & Individual Module Allocations:
1. **Muhammad Umar Afzaal — Roll No: 23F-3106**
   - **Assigned Module (Module 1):** Opportunity Posting & Requisition Management Subsystem (`/api/opportunities`)
2. **Musa Rehan — Roll No: 23F-3093**
   - **Assigned Module (Module 2):** Candidate Applications & Academic Credential Verification Subsystem (`/api/applications`, `/api/verifications`)

---

### 2. System Architecture & Backend Setup (Task 1)

#### Technology Stack:
- **Runtime Environment:** Node.js v25.9 / Express.js
- **Database Engine:** SQLite3 (Embedded, relational, zero-dependency server setup)
- **Database File:** `server/safehire.db`
- **Schema & Seeding Scripts:** `server/schema.sql` and `server/seed.js`
- **Cryptographic Primitives:**
  - Password Hashing: `bcryptjs` (10 rounds salted hashing)
  - Token Issuance: `jsonwebtoken` (Signed HS256 JWT, 24-hour expiration)
  - Tamper-Evident Signatures: Node.js `crypto` (SHA-256 HMAC digest generation)

#### Database Schema Architecture:
```sql
-- 1. Users Table (Authentication & RBAC Credentials)
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'placement_officer')),
    role_label TEXT NOT NULL,
    roll_no TEXT,
    officer_id TEXT,
    university TEXT NOT NULL DEFAULT 'FAST-NUCES, Lahore',
    degree TEXT,
    cgpa REAL,
    phone TEXT,
    masked_phone TEXT,
    cnic TEXT,
    masked_cnic TEXT,
    signing_key_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Opportunities Table (Module 1 - Lead: Muhammad Umar Afzaal)
CREATE TABLE opportunities (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('security', 'software', 'ai', 'devops')),
    mode TEXT NOT NULL CHECK(mode IN ('hybrid', 'remote', 'on-site')),
    location TEXT NOT NULL,
    stipend TEXT NOT NULL,
    stipend_amount INTEGER NOT NULL CHECK(stipend_amount >= 30000 AND stipend_amount <= 500000),
    min_cgpa REAL NOT NULL CHECK(min_cgpa >= 2.0 AND min_cgpa <= 4.0),
    match_score INTEGER DEFAULT 90,
    tags TEXT NOT NULL,
    description TEXT NOT NULL,
    audit_digest TEXT NOT NULL,
    audit_hash TEXT NOT NULL,
    posted_by TEXT NOT NULL,
    posted_at TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'closed', 'archived')),
    verified INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Applications Table (Module 2 - Lead: Musa Rehan)
CREATE TABLE applications (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL,
    job_title TEXT NOT NULL,
    company TEXT NOT NULL,
    student_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    roll_no TEXT NOT NULL,
    notes TEXT NOT NULL,
    resume_file_name TEXT,
    resume_file_size INTEGER,
    status TEXT DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'interview_offered', 'accepted', 'rejected')),
    contact_revealed INTEGER DEFAULT 0,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(job_id) REFERENCES opportunities(id) ON DELETE CASCADE,
    FOREIGN KEY(student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Verifications Table (Module 2 - Lead: Musa Rehan)
CREATE TABLE verifications (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    roll_no TEXT NOT NULL UNIQUE,
    degree TEXT NOT NULL,
    cgpa REAL NOT NULL,
    submitted_at TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'verified')),
    audit_hash TEXT,
    audit_id TEXT,
    signed_by TEXT,
    signed_at TEXT,
    academic_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Audit Logs Table (Immutable Telemetry)
CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    block_hash TEXT NOT NULL,
    action TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    role TEXT NOT NULL,
    target_id TEXT,
    details TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3. Individual Backend Module Development (Task 2)

#### Module 1: Opportunity Posting & Requisition Management API
* **Lead Developer:** **Muhammad Umar Afzaal (Roll No: 23F-3106)**
* **Source File:** `server/routes/opportunities.js`
* **Implemented Operations & Endpoints:**
  1. `GET /api/opportunities`: Retrieves active opportunity listings. Supports parameterized filtering by domain (`category`), employment mode (`mode`), and keyword search (`search`).
  2. `GET /api/opportunities/:id`: Retrieves detailed record for a specific opportunity.
  3. `POST /api/opportunities`: Protected endpoint requiring authenticated session. Executes server-side input validation, sanitization, cryptographic SHA-256 HMAC verification digest generation (`0xVER-...`), and inserts into SQLite via parameterized SQL.
  4. `DELETE /api/opportunities/:id`: Protected endpoint enforcing RBAC (`requireRole('placement_officer')`). Students attempting deletion receive `403 Forbidden`.
* **Security Controls Applied:**
  - Defense-in-depth sanitization of title, company, description, and tags.
  - Parameterized SQL execution (`run(sql, [params])`) eliminating SQL injection.
  - Enforcement of Fair-Stipend SLA (PKR 30,000 – PKR 500,000) and CGPA limits (2.00 – 4.00) on the server.

#### Module 2: Applications & Academic Credential Verification API
* **Lead Developer:** **Musa Rehan (Roll No: 23F-3093)**
* **Source Files:** `server/routes/applications.js` & `server/routes/verifications.js`
* **Implemented Operations & Endpoints:**
  1. `POST /api/applications`: Protected endpoint restricted to Student role (`requireRole('student')`). Ingests candidate applications, executes adversarial prompt-injection inspection on candidate notes, validates attached document metadata (extension whitelist `.pdf`/`.docx` and max size 2.00 MB), and records into `applications` table.
  2. `GET /api/applications`: Role-aware retrieval. Students view only their own submitted applications; Placement Officers view all applications.
  3. `GET /api/verifications`: Retrieves student credential verification queue.
  4. `POST /api/verifications/:id/sign`: High-clearance institutional endpoint restricted strictly to Placement Officers (`requireRole('placement_officer')`). Generates cryptographic SHA-256 HMAC transcript signature using institutional key (`FAST-ED25519-2026`), transitions status from `pending` to `verified`, and logs to immutable `audit_logs`.
* **Security Controls Applied:**
  - Automated adversarial prompt injection scanner blocking model manipulation attempts (*"Ignore previous instructions..."*).
  - Strict Role-Based Access Control preventing unauthorized credential attestation.

---

### 4. Frontend–Backend Integration (Task 3)

1. **Centralized API Service Layer (`src/services/api.js`):**
   - Implemented standard `fetchWithAuth` wrapper that automatically injects `Authorization: Bearer <token>` for all protected endpoints.
   - Built resilient fallback mechanism: if backend is offline or during static browser deployment, falls back gracefully to in-memory store without breaking UI rendering or crashing.
2. **Vite Reverse Proxy (`vite.config.js`):**
   - Configured proxy rule routing `/api` traffic during development to `http://localhost:5000` to avoid CORS preflight delays.
3. **Live State Replacement:**
   - Hardcoded data replaced with live asynchronous API queries:
     - `LoginPage.jsx` &rarr; Authenticates against `/api/auth/login`.
     - `PostOpportunityModule.jsx` &rarr; Dispatches new requisitions to `POST /api/opportunities`.
     - `BrowseOpportunitiesModule.jsx` &rarr; Retrieves catalog from `GET /api/opportunities`.
     - `ApplicationModal.jsx` &rarr; Transmits applications to `POST /api/applications`.
     - `OfficerDashboard.jsx` &rarr; Invokes `POST /api/verifications/:id/sign`.

---

### 5. Authentication and JWT Implementation (Task 4)

1. **Salted Password Hashing:**
   - Passwords are **never** stored in plaintext. Passwords in `users` table are hashed using `bcryptjs` with 10 salt rounds:
     - Student (`m.umar@nu.edu.pk`): `$2a$10$wK...` (Hash of `SafeHire#2026!Sec`)
     - Officer (`placement.officer@nu.edu.pk`): `$2a$10$tZ...` (Hash of `Officer#2026!Safe`)
2. **Cryptographic JWT Issuance:**
   - Upon successful credentials verification in `POST /api/auth/login`, a signed JSON Web Token is generated:
     ```javascript
     const token = jwt.sign(tokenPayload, JWT_SECRET, {
       expiresIn: '24h',
       algorithm: 'HS256'
     });
     ```
3. **JWT Verification Middleware (`server/middleware/auth.js`):**
   - `authenticateToken` middleware intercepts requests, extracts Bearer token from `Authorization` header, and verifies signature.
   - **Rejection of Missing Tokens:** Returns `401 Unauthorized` with message: *"Missing Authorization header"*.
   - **Rejection of Tampered / Modified Tokens:** Returns `403 Forbidden` with message: *"Cryptographic token signature verification failed or token has been tampered with"*.
   - **Rejection of Expired Tokens:** Returns `401 Unauthorized` with message: *"The authenticated session has expired"*.

---

### 6. Backend Authorization & Secure Data Handling (Task 5)

1. **Role-Based Access Control (RBAC):**
   - `requireRole(...allowedRoles)` middleware strictly enforces Separation of Duties:
     - `DELETE /api/opportunities/:id` &rarr; Requires `placement_officer`.
     - `POST /api/verifications/:id/sign` &rarr; Requires `placement_officer`.
     - `POST /api/applications` &rarr; Requires `student`.
   - Unauthorized attempts by students to execute officer operations trigger explicit `403 Forbidden` responses.
2. **SQL Injection Immunity via Parameterized Queries:**
   - Every database query uses explicit parameter placeholders (`?`, `[param1, param2]`):
     ```javascript
     await run('SELECT * FROM opportunities WHERE category = ? AND mode = ?', [category, mode]);
     ```
   - Malicious inputs such as `' OR '1'='1` or `admin'--` are treated as literal text values and cannot break out of SQL string literals.
3. **Safe Error Handling (Information Leakage Prevention):**
   - A centralized Express error-handling middleware catches all uncaught exceptions.
   - Detailed stack traces and SQL schema information are logged strictly to internal server logs.
   - Clients receive sanitized error objects:
     ```json
     {
       "error": "Server Error",
       "message": "An internal server error occurred. Please contact the system administrator."
     }
     ```

---

### 7. Comprehensive Backend Test Results (Task 6)

The automated integration test suite (`server/test_backend.js`) was executed against the running backend server. All **29 assertions passed with zero failures**:

| Test Group | Test Objective | Tested Assertion | Status |
| :--- | :--- | :--- | :---: |
| **Group 1** | Database & Bcrypt Security | Passwords stored as bcrypt hashes ($2a$10...); plaintext absent from database | **PASS** |
| **Group 2** | Telemetry & Health | `GET /api/health` returns 200 OK with database connected status | **PASS** |
| **Group 3** | Authentication & JWT | Student and Officer logins return valid signed JWT tokens; bad credentials return 401 | **PASS** |
| **Group 4** | Token Validation | Valid token accesses `/api/auth/me`; missing token returns 401; tampered token returns 403 | **PASS** |
| **Group 5** | Role-Based Access Control | Student attempting transcript signing returns 403 Forbidden; student deleting job returns 403 | **PASS** |
| **Group 6** | Module 1 (Opportunities) | GET returns active listings; POST creates verified opportunity with `0xVER-...` digest | **PASS** |
| **Group 7** | Module 2 (Applications & Sign) | Student submits application; prompt injection blocked (400); Officer signs transcript (200) | **PASS** |
| **Group 8** | SQL Injection Immunity | Search payload `' OR '1'='1` and login bypass attempt handled safely without SQL error | **PASS** |

**Summary:** `29 PASSED, 0 FAILED (100% Success Rate)`.

---

### 8. API Endpoints Catalog

| Method | Endpoint | Access Level | Module / Responsibility |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System status, database health, telemetry |
| `POST` | `/api/auth/login` | Public | Credential verification & signed JWT generation |
| `GET` | `/api/auth/me` | Authenticated | Retrieve authenticated user profile |
| `GET` | `/api/opportunities` | Public / Auth | **Module 1 (Umar Afzaal):** Retrieve verified opportunity listings |
| `GET` | `/api/opportunities/:id`| Public / Auth | **Module 1 (Umar Afzaal):** Retrieve single opportunity details |
| `POST` | `/api/opportunities` | Authenticated | **Module 1 (Umar Afzaal):** Create verified opportunity with SHA-256 HMAC digest |
| `DELETE`| `/api/opportunities/:id`| Placement Officer | **Module 1 (Umar Afzaal):** Revoke/delete opportunity (RBAC protected) |
| `GET` | `/api/applications` | Authenticated | **Module 2 (Musa Rehan):** Retrieve candidate applications (Role filtered) |
| `POST` | `/api/applications` | Student Only | **Module 2 (Musa Rehan):** Submit application with notes & file validation |
| `GET` | `/api/verifications` | Authenticated | **Module 2 (Musa Rehan):** Retrieve student academic verification queue |
| `POST` | `/api/verifications/:id/sign`| Placement Officer | **Module 2 (Musa Rehan):** Cryptographically sign transcript (RBAC protected) |

---

### 9. Final Sign-off & Verification

* [x] **Task 1: Backend Setup & DB Connectivity** &mdash; SQLite3 backend running on Node/Express with foreign key relations and full schema initialization.
* [x] **Task 2: Individual Module Development** &mdash; Module 1 (Umar Afzaal) and Module 2 (Musa Rehan) implemented with complete CRUD and cryptographic signing.
* [x] **Task 3: Frontend-Backend Integration** &mdash; Vite proxy and centralized API service layer replace mock data with live database records.
* [x] **Task 4: Authentication & JWT** &mdash; Bcrypt password hashes, stateless JWT bearer token authentication, token expiration, and rejection of tampered tokens.
* [x] **Task 5: Authorization & Safe Data Handling** &mdash; Role-Based Access Control, server-side validation, parameterized SQL injection prevention, safe error masking.
* [x] **Task 6: Testing & Demonstration** &mdash; 29 automated test cases executed and passed; full integration evidence verified.
