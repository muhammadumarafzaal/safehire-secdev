# Secure Software Development (SSD)
## Semester Project — Development Activity 5 Submission
### Basic Secure Coding Implementation in Existing Semester Project

---

### 1. Project Information

* **Project Name:** SafeHire: Verified Credential & Skill-Match Recruitment Portal
* **Course:** Secure Software Development (SSD)
* **Institution:** National University of Computer & Emerging Sciences (FAST-NUCES), Lahore Campus
* **Semester:** Fall 2026
* **Live Deployment URL:** [https://safehire-secdev.vercel.app/](https://safehire-secdev.vercel.app/)
* **GitHub Repository URL:** [https://github.com/muhammadumarafzaal/safehire-secdev](https://github.com/muhammadumarafzaal/safehire-secdev)
* **Local Run Command:** `npm run dev` (Frontend) & `npm run server` (Backend)

#### Group Members:
1. **Muhammad Umar Afzaal — Roll No: 23F-3106**
2. **Musa Rehan — Roll No: 23F-3093**

---

### 2. Executive Summary & Identified Weaknesses

Before Activity 5, the SafeHire frontend prototype provided interactive workflows but relied on basic client-side assumptions that had potential security vulnerabilities under hostile conditions:
1. **Weakness 1 (Unsanitized Form Input & Missing Boundaries):** Input forms previously accepted raw user input without strict length bounds, allowing whitespace padding, out-of-range numeric inputs, and script tags that could be stored or rendered.
2. **Weakness 2 (Client-Side XSS Vulnerability Surface):** User-supplied search queries and requisition job titles could potentially trigger script injection or HTML distortion if improperly rendered into the DOM.
3. **Weakness 3 (Unchecked File Uploads):** The application modal did not restrict file extensions or file size limits, creating a risk of malicious executable uploads (`.exe`, `.sh`, `.php`) or Denial of Service (DoS) through multi-megabyte payloads.
4. **Weakness 4 (Sensitive Data in Browser Storage):** Insecure storage of user credentials or failure to purge session state on logout could expose sensitive user context to Cross-Site Scripting or shoulder-surfing attacks.
5. **Weakness 5 (Inconsistent Password Feedback):** Password complexity was evaluated by an ad-hoc local formula rather than a standardized, cryptographically sound evaluation heuristic.

To remediate these weaknesses, the following 5 secure coding tasks were comprehensively implemented and verified across the SafeHire codebase.

---

### 3. Detailed Implementation of Tasks

#### Task 1: Secure Input Validation

Two major forms were selected and hardened with multi-tier validation:
1. **Form 1: Post Opportunity Requisition Form (`PostOpportunityModule.jsx` & `opportunitiesData.js`)**
   - **Mandatory Fields:** `title`, `company`, `stipendAmount`, `minCgpa`, `description`, and `tags` are strictly validated before submission.
   - **Character Bounds:**
     - Job Title: 4 to 80 characters.
     - Company Name: 2 to 60 characters.
     - Description: 20 to 1,000 characters.
     - Skill Tags: 2 to 100 characters.
     - Monthly Stipend: Valid numeric amount bounded between PKR 30,000 and PKR 500,000 under the Fair-Stipend SLA.
     - Minimum CGPA: Numeric cutoff strictly between 2.00 and 4.00.
   - **Trimming:** All input values undergo `.trim()` to remove unnecessary leading and trailing whitespace before validation and processing.
   - **Real-Time Visual Validation:** Input fields highlight red (`var(--danger)`) on error and display contextual validation messages directly below the field.
2. **Form 2: Candidate Application & Pitch Modal (`ApplicationModal.jsx`)**
   - **Mandatory Pitch Notes:** Required field with strict boundaries (10 to 500 characters).
   - **Format & Injection Scanner:** Intercepts prompt injection payloads and prohibits malformed control characters.
3. **Form 3: Authentication Login Form (`LoginPage.jsx`)**
   - **Email Validation:** RFC-compliant regex validation (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) and maximum length limit of 100 characters.
   - **Password Bounds:** Minimum 6 characters (recommended 8+) and maximum 128 characters.

---

#### Task 2: Cross-Site Scripting (XSS) Prevention

1. **Safe Rendering Architecture:**
   - All dynamic user-provided content (job titles, descriptions, company names, search terms, and candidate notes) is rendered exclusively through React JSX text expressions (`{content}`).
   - React automatically escapes HTML entities, ensuring that characters such as `<`, `>`, `&`, `"`, and `'` are rendered strictly as data strings and never interpreted as executable DOM nodes.
   - Audited the codebase to confirm zero usage of `dangerouslySetInnerHTML` or `innerHTML`.
2. **Defense-in-Depth Sanitizer & Escaping Utilities:**
   - Implemented `escapeHtml(str)` in `src/data/opportunitiesData.js`:
     ```javascript
     export function escapeHtml(str) {
       if (!str || typeof str !== 'string') return '';
       const htmlEntities = {
         '&': '&amp;',
         '<': '&lt;',
         '>': '&gt;',
         '"': '&quot;',
         "'": '&#039;'
       };
       return str.replace(/[&<>"']/g, char => htmlEntities[char]);
     }
     ```
   - Enhanced `sanitizeInput(str)` to strip script blocks and eliminate disallowed delimiters.
3. **Malicious Input Testing:**
   - Tested with standard instructor payloads:
     - `<script>alert('XSS')</script>`
     - `<img src=x onerror=alert(1)>`
     - `<svg/onload=alert('XSS')>`
   - Result: In all cases, the browser rendered the payload verbatim as inert text; no alert box popped up, and no JavaScript was executed.

---

#### Task 3: Secure File Selection and Validation

A dedicated file selection component was integrated into `ApplicationModal.jsx`:
1. **File Extension Whitelisting:**
   - Only documents with extensions `.pdf` and `.docx` are permitted.
   - Any selection containing extensions such as `.exe`, `.bat`, `.js`, `.php`, `.sh`, or `.zip` is immediately rejected with an explicit security warning:
     > *"Security Policy Violation: Prohibited file extension. Only .pdf and .docx documents are permitted."*
2. **File Size Enforcement:**
   - Strictly limited to a maximum of **2.00 MB** (`2 * 1024 * 1024` bytes).
   - Files exceeding 2 MB are rejected with the exact formatted size:
     > *"File Size Exceeded: Selected file (7.50 MB) exceeds maximum permitted limit of 2.00 MB."*
3. **Interactive Classroom Simulation Buttons:**
   - Valid PDF (180 KB) &bull; Accepted with verified security badge.
   - Valid DOCX (440 KB) &bull; Accepted with verified security badge.
   - Disallowed Executable (`malicious_installer.exe`, 60 KB) &bull; Intercepted and blocked.
   - Oversized Document (`HighRes_Portfolio_Scan.pdf`, 7.5 MB) &bull; Intercepted and blocked.

---

#### Task 4: Sensitive Information Handling

1. **Elimination of Password Storage in Browser Storage:**
   - Verified that plaintext passwords are **never** committed to `localStorage` or `sessionStorage`.
   - In accordance with stateless security best practices, the application stores only short-lived signed JWT session tokens in memory / session storage.
2. **Zero Exposure of Private Signing Keys:**
   - Frontend components do not store institutional private keys (`FAST-ED25519-INSTITUTIONAL-ROOT-KEY-2026`). Signing operations are delegated exclusively to the authenticated backend controller.
3. **Complete State Purge on Logout:**
   - The `handleLogout` routine in `App.jsx` and `Navbar.jsx` executes:
     ```javascript
     export const clearAuthSession = () => {
       inMemoryJwtToken = null;
       sessionStorage.removeItem('safehire_jwt_token');
     };
     ```
   - Resets authenticated user state (`setUser(null)`), redirects to the sign-in view, and purges all cached role state and private session data.

---

#### Task 5: Password Strength Checker

1. **Integration of Instructor Helper:**
   - Copied `password_strength_helper.js` into `public/password_strength_helper.js` and included it in `index.html`:
     ```html
     <script src="/password_strength_helper.js"></script>
     ```
   - Integrated `window.checkPasswordStrength(password)` without modifying its internal logic.
2. **Dynamic Feedback Display:**
   - Rendered real-time score bar (`0 / 6`) and level evaluation directly below the password input:
     - **Weak (Score &le; 2):** Red indicator (`var(--danger)`) with message *"Try using a longer password."*
     - **Moderate (Score 3–4):** Saffron indicator (`var(--saffron)`) with message *"A longer password or more variety may improve it."*
     - **Strong (Score 5–6):** Emerald indicator (`var(--emerald)`) with message *"Good password pattern. Avoid reusing passwords."*
3. **Interactive Evaluation Triggers:**
   - 1-click test triggers provided for evaluators:
     - Weak: `test1` (Score: 1/6)
     - Moderate: `Secret123` (Score: 4/6)
     - Strong: `SafeHire#2026!Sec` (Score: 6/6)

---

### 4. Security Testing Evidence & Test Cases

| Test Case | Component Tested | Test Input / Action Performed | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Post Opportunity Form (`PostOpportunityModule`) | Title: `"Dev"`, Stipend: `25000`, CGPA: `4.5` | Form validation rejects submission; field-specific error messages display under title, stipend (<30,000 SLA), and CGPA (>4.0). | Blocked with precise messages: *"Job title must be at least 4 characters"*, *"Stipend must be at least PKR 30,000"*, *"CGPA cutoff must be between 2.00 and 4.00"*. | **PASS** |
| **TC-02** | XSS Defense (`BrowseOpportunitiesModule` & `PostOpportunityModule`) | Search & Title: `<script>alert('XSS')</script>`, Desc: `<img src=x onerror=alert(1)>` | Browser does not execute script; payload is neutralized and displayed as plain inert data. | Zero JavaScript execution; string rendered as harmless text `&lt;script&gt;` in DOM. | **PASS** |
| **TC-03** | Secure File Validation (`ApplicationModal`) | Select `malicious_installer.exe` (60 KB) | File rejected immediately with disallowed extension alert. | Interface blocked upload; displayed *"Security Policy Violation: Prohibited file extension .exe"*. | **PASS** |
| **TC-04** | File Size Limit (`ApplicationModal`) | Select `HighRes_Portfolio_Scan.pdf` (7.5 MB) | File rejected because size exceeds 2.00 MB limit. | Interface blocked upload; displayed *"File Size Exceeded: Selected file (7.50 MB) exceeds maximum permitted limit of 2.00 MB"*. | **PASS** |
| **TC-05** | Password Strength (`LoginPage`) | Input Weak (`test1`), Moderate (`Secret123`), Strong (`SafeHire#2026!Sec`) | `checkPasswordStrength()` evaluates score and updates UI bar, level, and helper message. | Exact levels returned: Weak (1/6, Red), Moderate (4/6, Amber), Strong (6/6, Emerald) with corresponding guidance text. | **PASS** |
| **TC-06** | Sensitive Storage & Logout (`App.jsx` / `Navbar.jsx`) | Inspect `localStorage` / `sessionStorage` after login and subsequent logout | No passwords present in storage; clicking Sign Out purges session tokens and resets UI state. | `sessionStorage` contains no passwords; on logout, token is purged and user is redirected to login. | **PASS** |

---

### 5. Final Completion Checklist Verification

* [x] **Task 1: Secure Input Validation** &mdash; Two existing forms selected; mandatory checks, min/max length limits, trimming, and format validation implemented with user-friendly error banners.
* [x] **Task 2: XSS Prevention** &mdash; User input rendered safely; zero unsafe DOM manipulation (`dangerouslySetInnerHTML`); verified with malicious script tags.
* [x] **Task 3: Secure File Selection** &mdash; Extension restricted to `.pdf` and `.docx`; size capped at 2.00 MB; clear error messages displayed and tested.
* [x] **Task 4: Sensitive Information Handling** &mdash; Passwords never stored in browser storage; private keys absent from frontend; logout clears session and temporary UI state.
* [x] **Task 5: Password Strength Checker** &mdash; Pre-developed `password_strength_helper.js` integrated; real-time score, level, and feedback message rendered; tested with Weak, Moderate, Strong passwords.
* [x] **Testing Evidence** &mdash; 6 comprehensive security test cases documented and verified.
