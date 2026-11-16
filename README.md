# 🛡️ SafeHire: Verified Credential & Skill-Match Recruitment Portal

> **Secure Software Development (SSD) — Semester Project**  
> **Development Activity 5 & Activity 6: Full-Stack Secure Coding & Backend Integration**  
> **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus  
> **Team Members:**  
> - **Muhammad Umar Afzaal** (`23F-3106`) &mdash; Module 1 Lead (Opportunity Posting & Requisitions)  
> - **Musa Rehan** (`23F-3093`) &mdash; Module 2 Lead (Candidate Applications & Academic Verification)  
> **Live Production URL:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)  
> **GitHub Repository:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)

[![CI/CD Pages Deployment](https://github.com/muhammadumarafzaal/safehire-secdev/actions/workflows/deploy.yml/badge.svg)](https://github.com/muhammadumarafzaal/safehire-secdev/actions)
[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-29%2F29%20Passed-brightgreen)](https://github.com/muhammadumarafzaal/safehire-secdev)
[![OWASP Top 10](https://img.shields.io/badge/Security-OWASP%20Hardened-emerald)](#-security-principles-implemented)
[![Database](https://img.shields.io/badge/Database-SQLite3%20Relational-blue)](#-backend-architecture--database-task-1)
[![Authentication](https://img.shields.io/badge/Auth-Stateless%20JWT%20%2B%20Bcrypt-orange)](#-authentication--jwt-implementation-task-4)

---

## 📑 Table of Contents
1. [Project Overview](#-project-overview)
2. [System Architecture Diagram](#-system-architecture-diagram)
3. [Activity 5: Basic Secure Coding Implementation](#-activity-5-basic-secure-coding-implementation)
   - [Task 1: Secure Input Validation](#task-1-secure-input-validation)
   - [Task 2: Cross-Site Scripting (XSS) Prevention](#task-2-cross-site-scripting-xss-prevention)
   - [Task 3: Secure File Selection and Validation](#task-3-secure-file-selection-and-validation)
   - [Task 4: Sensitive Information Handling](#task-4-sensitive-information-handling)
   - [Task 5: Password Strength Checker](#task-5-password-strength-checker)
4. [Activity 6: Backend Development & Full-Stack Integration](#-activity-6-backend-development--full-stack-integration)
   - [Task 1: Backend Setup & Database Connectivity](#task-1-backend-setup--database-connectivity)
   - [Task 2: Individual Module Development (Umar & Musa)](#task-2-individual-module-development)
   - [Task 3: Frontend–Backend Integration](#task-3-frontendbackend-integration)
   - [Task 4: Authentication & JWT Implementation](#task-4-authentication--jwt-implementation)
   - [Task 5: Authorization & Safe Data Handling](#task-5-authorization--safe-data-handling)
   - [Task 6: Testing & Demonstration](#task-6-testing--demonstration)
5. [REST API Documentation](#-rest-api-documentation)
6. [Quick Start & Local Run Guide](#-quick-start--local-run-guide)
7. [How to Deploy Backend](#-how-to-deploy-backend)
8. [Submission Artifacts](#-submission-artifacts)

---

## 🌟 Project Overview

**SafeHire** is a university-enterprise recruitment and credential attestation platform engineered under strict Secure Software Development (SSD) principles. It bridges academia and industry by ensuring:
- **Verified Academic Badges:** Academic credentials cryptographically signed via SHA-256 HMAC by the University Placement Office.
- **Role-Based Access Control (RBAC):** Strict Separation of Duties between Students (applying, reviewing matches) and Placement Officers (verifying transcripts, vetting employers, approving requisitions).
- **Active Data Minimization (GDPR Art. 5):** Personal candidate contacts (phone, CNIC) are masked by default and only disclosed upon mutual acceptance of an interview offer.
- **Untrusted Input Defense:** Real-time interception of adversarial prompt injection payloads intended to manipulate model matching.

---

## 🏗️ System Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend["Frontend Client (React 18 + Vite)"]
        UI["UI Layer (tokens.css, Components)"]
        Forms["Input Forms (Validation, Trimming, Sanitization)"]
        FileCheck["File Validator (.pdf, .docx, <=2MB)"]
        PassStrength["Password Helper (password_strength_helper.js)"]
        APIService["api.js (fetchWithAuth, Bearer JWT, Fallback)"]
    end

    subgraph ReverseProxy["Vite Dev Server Proxy"]
        Proxy["Proxy: /api -> http://localhost:5000"]
    end

    subgraph BackendServer["Express.js Backend API (Port 5000)"]
        AuthMid["authenticateToken & requireRole RBAC Middleware"]
        AuthRoute["/api/auth (Login, JWT Issuance, Salted Bcrypt)"]
        Mod1["Module 1: /api/opportunities (Lead: Umar Afzaal)"]
        Mod2App["Module 2: /api/applications (Lead: Musa Rehan)"]
        Mod2Ver["Module 2: /api/verifications (Lead: Musa Rehan)"]
        ErrMid["Production Safe Error Handler (Masks Stacks)"]
    end

    subgraph DatabaseLayer["SQLite3 Relational Database (safehire.db)"]
        T_Users["users (Bcrypt hashes, Roles)"]
        T_Opps["opportunities (Requisitions, Digest)"]
        T_Apps["applications (Submissions, Metadata)"]
        T_Vers["verifications (Queue, SHA-256 Badges)"]
        T_Logs["audit_logs (Immutable Telemetry)"]
    end

    UI --> Forms
    Forms --> APIService
    FileCheck --> APIService
    PassStrength --> Forms
    APIService --> Proxy
    Proxy --> AuthMid
    AuthMid --> AuthRoute
    AuthMid --> Mod1
    AuthMid --> Mod2App
    AuthMid --> Mod2Ver
    AuthRoute --> T_Users
    Mod1 --> T_Opps
    Mod2App --> T_Apps
    Mod2Ver --> T_Vers
    Mod1 -.-> T_Logs
    Mod2Ver -.-> T_Logs
    BackendServer --> ErrMid
```

---

## 🛡️ Activity 5: Basic Secure Coding Implementation

Activity 5 hardened the application frontend with defense-in-depth secure coding controls:

### Task 1: Secure Input Validation
- **Selected Forms:**
  1. *Opportunity Requisition Form* (`PostOpportunityModule.jsx`): Mandatory field checks, length constraints (Title: 4-80 chars; Company: 2-60 chars; Description: 20-1000 chars; Tags: 2-100 chars), numeric range validation for monthly stipend (PKR 30,000 – 500,000 Fair-Stipend SLA) and CGPA cutoff (2.00 – 4.00).
  2. *Candidate Application Form* (`ApplicationModal.jsx`): Candidate pitch notes required (10-500 chars).
  3. *Authentication Form* (`LoginPage.jsx`): RFC-compliant institutional email validation, password bounds (min 6 chars, max 128 chars).
- **Trimming:** All input values undergo `.trim()` before validation to prevent whitespace bypass.
- **User Feedback:** Contextual inline error messages rendered in red (`var(--danger)`) immediately below erroneous fields.

### Task 2: Cross-Site Scripting (XSS) Prevention
- **Inert Data Rendering:** All dynamic user values (titles, descriptions, search queries) are rendered via standard React JSX text nodes, which automatically escape HTML entities.
- **Zero Unsafe DOM Manipulation:** Audited the codebase to guarantee zero usage of `dangerouslySetInnerHTML` or `innerHTML`.
- **Explicit Escaping Utility:** Implemented `escapeHtml(str)` in `src/data/opportunitiesData.js` converting `&`, `<`, `>`, `"`, `'` into `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#039;`.
- **Malicious Payload Verification:** Tested against `<script>alert('XSS')</script>`, `<img src=x onerror=alert(1)>`, and `<svg onload=alert(1)>`. The browser displays them strictly as literal string characters with zero script execution.

### Task 3: Secure File Selection and Validation
- **Component:** Integrated into `ApplicationModal.jsx` for attaching verified transcripts or resumes.
- **Extension Whitelist:** Strictly restricted to `.pdf` and `.docx`. Executables (`.exe`, `.bat`, `.sh`, `.js`, `.php`) are rejected with an explicit security alert.
- **Maximum Size Boundary:** Capped at **2.00 MB** (`2,097,152` bytes). Oversized files trigger a size calculation error.
- **Interactive Simulator:** 1-click test triggers provided for evaluators:
  - Valid PDF (180 KB) &bull; Permitted
  - Valid DOCX (440 KB) &bull; Permitted
  - Disallowed Executable (`payload.exe`) &bull; Blocked
  - Oversized PDF (`7.50 MB`) &bull; Blocked

### Task 4: Sensitive Information Handling
- **No Passwords in Storage:** Verified that plaintext passwords are never saved to `localStorage` or `sessionStorage`.
- **No Exposed Secrets:** Institutional private keys (`FAST-ED25519-INSTITUTIONAL-ROOT-KEY-2026`) are maintained strictly on the backend.
- **Comprehensive Logout:** `clearAuthSession()` removes JWT session tokens and resets user state (`setUser(null)`), completely wiping temporary UI context.

### Task 5: Password Strength Checker
- **Integration:** Integrated instructor-provided `password_strength_helper.js` via `window.checkPasswordStrength(password)` without altering its internal logic.
- **Dynamic Visual Feedback:** Displays real-time score (0–6), color-coded progress bar, complexity tier (Weak, Moderate, Strong), and contextual recommendation messages.
- **1-Click Test Triggers:**
  - Weak: `test1` (Score: 1/6 &bull; Red &bull; *"Try using a longer password."*)
  - Moderate: `Secret123` (Score: 4/6 &bull; Amber &bull; *"A longer password or more variety may improve it."*)
  - Strong: `SafeHire#2026!Sec` (Score: 6/6 &bull; Emerald &bull; *"Good password pattern. Avoid reusing passwords."*)

---

## ⚙️ Activity 6: Backend Development & Full-Stack Integration

Activity 6 connected the SafeHire frontend to an enterprise Express backend backed by a relational SQLite3 database:

### Task 1: Backend Setup & Database Connectivity
- **Server:** Node.js Express server running on port `5000` with CORS, JSON body parsers, and defense-in-depth HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1`).
- **Database (`server/safehire.db`):** Initialized with 5 relational tables:
  1. `users`: Credentials, bcrypt hashes, roles, student & officer metadata.
  2. `opportunities`: Module 1 job listings, requirements, cryptographic audit digests.
  3. `applications`: Module 2 student job applications, pitch notes, file metadata.
  4. `verifications`: Module 2 student verification queue, cryptographic SHA-256 HMAC badges.
  5. `audit_logs`: Immutable security ledger tracking all state mutations.

### Task 2: Individual Module Development
- **Module 1 (Lead: Muhammad Umar Afzaal &bull; 23F-3106):**
  - **Requisition Subsystem (`server/routes/opportunities.js`):**
    - `GET /api/opportunities`: Search and multi-facet filtering.
    - `POST /api/opportunities`: Server-validated requisition submission, automated SHA-256 HMAC digest generation (`0xVER-...`), and parameterized persistence.
    - `DELETE /api/opportunities/:id`: Role-restricted job revocation (Placement Officers only).
- **Module 2 (Lead: Musa Rehan &bull; 23F-3093):**
  - **Applications & Credential Verification Subsystem (`server/routes/applications.js` & `server/routes/verifications.js`):**
    - `POST /api/applications`: Student application submission with automated prompt-injection scanner and document verification.
    - `GET /api/applications`: Role-partitioned application review.
    - `GET /api/verifications`: Review student credential verification queue.
    - `POST /api/verifications/:id/sign`: Placement Officer signs student academic transcripts, generating institutional SHA-256 HMAC digest and audit block ID (`0x...`).

### Task 3: Frontend–Backend Integration
- **Central API Client (`src/services/api.js`):** Provides clean methods (`api.login`, `api.createOpportunity`, `api.submitApplication`, `api.signVerification`) with automatic Bearer token injection.
- **Graceful Fallback:** If the backend server is offline or when running in static mode on GitHub Pages, the application falls back gracefully to in-memory state, ensuring the site never breaks.
- **Vite Proxy:** Forwards `/api` requests to `http://localhost:5000` during development.

### Task 4: Authentication & JWT Implementation
- **Salted Bcrypt Hashing:** Passwords in the database are hashed with `bcryptjs` using 10 salt rounds (no plaintext storage).
- **Signed Bearer JWT:** Valid logins receive a signed HS256 JSON Web Token containing identity claims with 24-hour expiration.
- **Token Verification Middleware (`authenticateToken`):** Validates token signatures on all protected endpoints.
- **Rejection Testing:** Missing tokens return `401 Unauthorized`; modified/tampered tokens return `403 Forbidden`; expired tokens return `401 Unauthorized`.

### Task 5: Authorization & Safe Data Handling
- **Role-Based Access Control (`requireRole`):** Strictly enforces Separation of Duties. Students cannot sign transcripts or delete job listings (`403 Forbidden`).
- **SQL Injection Prevention:** 100% of SQL queries use parameterized placeholders (`?`, `[params]`). Payloads like `' OR '1'='1` or `admin'--` are safely neutralized as literal text.
- **Safe Error Masking:** Production error middleware logs full error details internally while returning sanitized generic JSON messages (`{ "error": "Server Error", "message": "An internal server error occurred." }`) without leaking stack traces or database schema information.

### Task 6: Testing & Demonstration
- Automated integration test suite (`server/test_backend.js`) runs **29 automated security checks**:
  - `npm test` &rarr; **29 PASSED, 0 FAILED (100% Success Rate)**.

---

## 📡 REST API Documentation

| Method | Endpoint | Clearance / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System status, database health, telemetry |
| `POST` | `/api/auth/login` | Public | Credential verification & signed JWT issuance |
| `GET` | `/api/auth/me` | Authenticated | Retrieve authenticated user profile |
| `GET` | `/api/opportunities` | Public / Auth | **Module 1 (Umar):** Retrieve opportunity listings with filters |
| `GET` | `/api/opportunities/:id` | Public / Auth | **Module 1 (Umar):** Retrieve single opportunity details |
| `POST` | `/api/opportunities` | Authenticated | **Module 1 (Umar):** Create verified opportunity with SHA-256 HMAC digest |
| `DELETE`| `/api/opportunities/:id`| Placement Officer | **Module 1 (Umar):** Revoke opportunity (RBAC protected) |
| `GET` | `/api/applications` | Authenticated | **Module 2 (Musa):** Retrieve applications (Filtered by role) |
| `POST` | `/api/applications` | Student | **Module 2 (Musa):** Submit application with prompt scanner |
| `GET` | `/api/verifications` | Authenticated | **Module 2 (Musa):** Retrieve student verification queue |
| `POST` | `/api/verifications/:id/sign`| Placement Officer | **Module 2 (Musa):** Cryptographically sign transcript (RBAC protected) |

---

## 🚀 Quick Start & Local Run Guide

### 1. Prerequisites
- Node.js (v18, v20, or v22+)
- Python 3 with `reportlab` (for generating submission PDFs)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/muhammadumarafzaal/safehire-secdev.git
cd safehire-secdev

# Install dependencies
npm install
```

### 3. Initialize & Seed Database
```bash
npm run server:seed
```

### 4. Run Automated Backend Tests
```bash
npm test
# Output: 29 PASSED, 0 FAILED
```

### 5. Launch Full Application Locally
In Terminal 1 (Start Backend Server on Port 5000):
```bash
npm run server
```

In Terminal 2 (Start Frontend Dev Server on Port 3000):
```bash
npm run dev
```

Open browser at **[http://localhost:3000](http://localhost:3000)**.

---

## ☁️ How to Deploy Backend

Deploying the SafeHire backend is simple because the backend is self-contained with Node.js, Express, and SQLite3:

### Option 1: Deploy on Render (Recommended — Free & Automated)
1. Fork or push the repo to GitHub: `muhammadumarafzaal/safehire-secdev`.
2. Go to **[Render.com](https://render.com/)** and sign in.
3. Click **New +** &rarr; **Web Service**.
4. Select your GitHub repository `safehire-secdev`.
5. Configure the service settings:
   - **Name:** `safehire-backend`
   - **Environment:** `Node`
   - **Region:** Any (e.g. Frankfurt or Oregon)
   - **Branch:** `main`
   - **Build Command:** `npm install && node server/seed.js`
   - **Start Command:** `node server/server.js`
6. Under **Environment Variables**, add:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `JWT_SECRET`: Any random 64-character secret string (e.g. `your_custom_jwt_secret_key_2026`)
7. Click **Create Web Service**.
8. Once deployed, Render provides your live URL: `https://safehire-backend.onrender.com`.

### Option 2: Deploy on Railway
1. Go to **[Railway.app](https://railway.app/)** and sign in.
2. Click **New Project** &rarr; **Deploy from GitHub repo**.
3. Select `safehire-secdev`.
4. Add environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `JWT_SECRET=your_secret_key`
5. Railway will automatically detect the `Dockerfile` or Node project and deploy your backend!

### Option 3: Deploy via Docker
```bash
# Build the Docker image
docker build -t safehire-backend .

# Run the container
docker run -d -p 5000:5000 -e JWT_SECRET="your_custom_secret" safehire-backend
```

### Option 4: Connecting the Frontend to the Deployed Backend
Once your backend is live (e.g., `https://safehire-backend.onrender.com`):
1. In your frontend repository settings (e.g., on Vercel or GitHub Pages), set the environment variable:
   ```
   VITE_API_URL=https://safehire-backend.onrender.com/api
   ```
2. Re-deploy the frontend. The frontend will now make live REST requests to your deployed backend!

---

## 📁 Repository Structure

```
SSD_PROJECT/
├── .github/
│   └── workflows/
│       └── deploy.yml                         # Automated GitHub Pages CI/CD Pipeline
├── dist/                                      # Production bundle (Vite)
├── public/
│   ├── password_strength_helper.js            # Instructor Password Strength Helper
│   ├── safehire-icon.svg                      # Brand iconography
│   └── safehire-logo-light.svg                # Brand logo
├── server/                                    # Express & SQLite Backend
│   ├── middleware/
│   │   └── auth.js                            # JWT Verification & RBAC requireRole
│   ├── routes/
│   │   ├── auth.js                            # /api/auth (Login, JWT, Bcrypt)
│   │   ├── opportunities.js                   # Module 1: Opportunities API (Umar Afzaal)
│   │   ├── applications.js                    # Module 2: Applications API (Musa Rehan)
│   │   └── verifications.js                   # Module 2: Academic Verification API (Musa Rehan)
│   ├── db.js                                  # SQLite3 Database Connection & Query Wrappers
│   ├── safehire.db                            # SQLite3 Database File
│   ├── schema.sql                             # Relational Database Schema
│   ├── seed.js                                # Database Seeding Script (Bcrypt Hashes)
│   ├── server.js                              # Main Express Application
│   └── test_backend.js                        # 29-Test Automated Security Test Suite
├── src/
│   ├── components/                            # Modular React UI Components
│   │   ├── ApplicationModal.jsx               # Candidate Application & File Validation
│   │   ├── AccessDeniedModal.jsx              # 403 Forbidden Security Dialog
│   │   ├── AuditDrawer.jsx                    # Immutable Ledger Drawer
│   │   ├── Navbar.jsx                         # Role-aware Navigation with Logout
│   │   ├── Footer.jsx                         # Quiet Editorial Footer
│   │   ├── StatusChip.jsx                     # Minimalist Status Badges
│   │   └── Toast.jsx                          # Non-intrusive Toast Stack
│   ├── data/
│   │   ├── demoUsers.js                       # Demo Users & Credentials Store
│   │   └── opportunitiesData.js               # Validation, Anti-XSS, & Crypto Digest
│   ├── pages/
│   │   ├── HomePage.jsx                       # Platform Overview
│   │   ├── LoginPage.jsx                      # Functional Login & Password Strength Checker
│   │   ├── DashboardPage.jsx                  # Protected Route Dispatcher
│   │   ├── StudentDashboard.jsx               # Student Portal & Data Minimization
│   │   ├── OfficerDashboard.jsx               # Placement Officer Console & Transcript Signing
│   │   ├── PostOpportunityModule.jsx          # Module 1: Post Opportunity Requisition
│   │   └── BrowseOpportunitiesModule.jsx      # Module 2: Browse Catalog & Explorer
│   ├── services/
│   │   └── api.js                             # Frontend API Client with JWT & Fallback
│   ├── App.jsx                                # Orchestrator & State Manager
│   ├── main.jsx                               # React DOM Entrypoint
│   ├── tokens.css                             # Editorial Design System
│   └── index.css                              # Root Stylesheet
├── Activity_1_Submission_Document.md          # Activity 1 Submission Sheet
├── Activity_2_Submission_Document.md          # Activity 2 Submission Sheet
├── Activity_3_Submission_Document.md          # Activity 3 Submission Sheet
├── Activity_4_Submission_Document.md          # Activity 4 Submission Sheet
├── Activity_5_Submission_Document.md          # Activity 5 Submission Sheet (Secure Coding)
├── Activity_6_Submission_Document.md          # Activity 6 Submission Sheet (Backend Integration)
├── SafeHire_Activity_1_Submission_Report.pdf  # Activity 1 PDF Report
├── SafeHire_Activity_2_Submission_Report.pdf  # Activity 2 PDF Report
├── SafeHire_Activity_3_Submission_Report.pdf  # Activity 3 PDF Report
├── SafeHire_Activity_4_Submission_Report.pdf  # Activity 4 PDF Report
├── SafeHire_Activity_5_Submission_Report.pdf  # Activity 5 PDF Report
├── SafeHire_Activity_6_Submission_Report.pdf  # Activity 6 PDF Report
├── generate_activity_5_pdf.py                 # ReportLab PDF Generator for Activity 5
├── generate_activity_6_pdf.py                 # ReportLab PDF Generator for Activity 6
├── Dockerfile                                 # Container build specification
├── render.yaml                                # Render Blueprint configuration
├── package.json                               # Dependencies & npm scripts
├── vite.config.js                             # Vite configuration with /api proxy
└── README.md                                  # Project Documentation
```

---

## 📑 Submission Artifacts

1. **Activity 5 Submission Document:** [`Activity_5_Submission_Document.md`](./Activity_5_Submission_Document.md)
2. **Activity 5 Official PDF Report:** [`SafeHire_Activity_5_Submission_Report.pdf`](./SafeHire_Activity_5_Submission_Report.pdf)
3. **Activity 6 Submission Document:** [`Activity_6_Submission_Document.md`](./Activity_6_Submission_Document.md)
4. **Activity 6 Official PDF Report:** [`SafeHire_Activity_6_Submission_Report.pdf`](./SafeHire_Activity_6_Submission_Report.pdf)
5. **Database Schema:** [`server/schema.sql`](./server/schema.sql)
6. **Backend Test Suite:** [`server/test_backend.js`](./server/test_backend.js)
