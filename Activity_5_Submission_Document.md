# Secure Software Development (SSD)
## Semester Project — Development Activity 5 Submission (Updated for Final Release)
### Basic Secure Coding Implementation in Existing Semester Project

*(Syllabus Alignment Note: In this course section, Secure Coding was assigned as Activity 5 — corresponding to Activity 6 in the Activity 8 Part C syllabus template.)*

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Group Members:**
  1. **Muhammad Umar Afzaal — Roll No: 23F-3106**
  2. **Musa Rehan — Roll No: 23F-3093**

---

### 2. Secure Coding Improvements Implemented & Hardened

#### Task 1: Secure Input Validation (Client & Server Parity)
* **Post Opportunity Form (`PostOpportunityModule.jsx`, `opportunitiesData.js`, `server/routes/opportunities.js`):**
  * Mandatory field checks, `.trim()` whitespace normalization, Title (4–80 chars), Company (2–60 chars), Tags (2–100 chars), Description (20–1000 chars), Stipend (PKR 30,000–500,000), and CGPA (2.00–4.00).
* **Candidate Application Form (`ApplicationModal.jsx`, `server/routes/applications.js`):**
  * Mandatory candidate pitch notes (10–500 chars), trimmed, scanned for HTML/XSS and prompt-injection payloads.
* **Login Form (`LoginPage.jsx`, `server/routes/auth.js`):**
  * Email format validation (`maxLength=100`) and password length boundaries (`6–128` chars), backed by brute-force rate limiting (`429`).

#### Task 2: Cross-Site Scripting (XSS) Prevention
* Zero usage of `dangerouslySetInnerHTML` or `innerHTML`; all user strings render via safe React JSX text nodes.
* Explicit `escapeHtml(str)` and `containsUnsafeHtml(str)` utilities detect and reject `<script>`, `<img onerror=...>`, `<svg onload=...>`, and `javascript:` across `title`, `company`, `tags`, `description`, and `notes` on both client and server.
* Search bar uses `validateSearchQuery()` (50-char cap and stripping `<`, `>`, `{`, `}`, `\`).

#### Task 3: Secure File Selection & Validation (Hardened in Final Release)
* Integrated in `ApplicationModal.jsx` and mirrored on `server/routes/applications.js`.
* **Single-Extension Whitelist:** Strict regex `/^[a-zA-Z0-9][a-zA-Z0-9._\s-]{0,115}\.(pdf|docx)$/i` blocks `.exe`, `.bat`, `.sh`, `.php`, `.js`, path traversal (`..`, `/`, `\`), and double extensions (`.exe.pdf`).
* **Size Boundaries:** Rejects empty `0`-byte files as well as oversized files above `2.00 MB` (`2,097,152` bytes).

#### Task 4: Sensitive Information Handling (Hardened in Final Release)
* **Zero Passwords in Frontend Profile Store or Storage:** Removed plaintext `password` fields from `DEMO_USERS` in `src/data/demoUsers.js`; `LoginPage` clears password state immediately on sign-in; neither `localStorage` nor `sessionStorage` stores passwords.
* **On-Demand PII & Secret Isolation:** Raw CNIC is omitted from login/me JSON and fetched strictly via authenticated `GET /api/auth/pii`. Institutional signing secret and JWT secrets live on the backend only.
* **Server-Backed Logout:** `api.logout()` calls `POST /api/auth/logout` (blacklisting the JWT `jti`), wipes `sessionStorage`, resets React `user` state to `null`, and redirects to Sign In.

#### Task 5: Password Strength Checker
* Integrated instructor-provided `public/password_strength_helper.js` via `window.checkPasswordStrength(password)` in `LoginPage.jsx` without modifying its internal algorithm, displaying Weak (1/6), Moderate (3–4/6), and Strong (6/6) visual bars and recommendations.

---

### 3. Verified Security Test Cases

| Test ID | Feature Tested | Test Input / Action | Expected &amp; Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Input Bounds (`PostOpportunityModule`) | Empty title / Stipend `< 30000` / CGPA `> 4.0` | Blocked client &amp; server-side (`400`); inline red errors displayed | **PASS** |
| **TC-02** | XSS &amp; HTML Defense | `<script>alert('XSS')</script>` &amp; `<img src=x onerror=alert(1)>` | Blocked with `400` validation error on form submit; sanitized in search | **PASS** |
| **TC-03** | File Extension &amp; Double-Ext | `malicious_installer.exe` &amp; `resume.exe.pdf` | Blocked in modal &amp; rejected with `400` on `POST /api/applications` | **PASS** |
| **TC-04** | Zero-Byte &amp; Oversized File | `empty.pdf` (`0 B`) &amp; `HighRes_Portfolio_Scan.pdf` (`7.5 MB`) | Both rejected client &amp; server-side (`400`) | **PASS** |
| **TC-05** | Password Strength Helper | `test1`, `Secret123`, `SafeHire#2026!Sec` | Weak (Red), Moderate (Amber), Strong (Emerald) scores verified | **PASS** |
| **TC-06** | Storage &amp; Logout Revocation | Inspect storage + replay JWT after Sign Out | Zero passwords in storage; replayed JWT rejected with `401` | **PASS** |
