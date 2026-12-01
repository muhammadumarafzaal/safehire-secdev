import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak, Image
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def build_roman_urdu_guide_pdf(output_filename="SafeHire_Presentation_and_Demo_Guide_Roman_Urdu.pdf"):
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        leftMargin=32,
        rightMargin=32,
        topMargin=28,
        bottomMargin=28,
        title="SafeHire Final Security Presentation & Live Demo Guide (Roman Urdu)"
    )
    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    emerald = colors.HexColor("#1F7A63")
    mint_bg = colors.HexColor("#ECF7F3")
    surface = colors.HexColor("#F6F4EE")
    amber_bg = colors.HexColor("#FFFBEB")
    amber_border = colors.HexColor("#D97706")
    red_bg = colors.HexColor("#FEF2F2")
    red_border = colors.HexColor("#C0392B")
    ink = colors.HexColor("#0E1A17")
    muted = colors.HexColor("#4B5B56")
    line = colors.HexColor("#D5D1C4")

    title_s = ParagraphStyle("TitleS", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=16, leading=20, textColor=pine)
    sub_s = ParagraphStyle("SubS", parent=styles["Normal"], fontName="Helvetica", fontSize=8.8, leading=12, textColor=muted)
    h1_s = ParagraphStyle("H1S", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=pine, spaceBefore=10, spaceAfter=4)
    h2_s = ParagraphStyle("H2S", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=9.5, leading=13, textColor=emerald, spaceBefore=6, spaceAfter=3)
    body_s = ParagraphStyle("BodyS", parent=styles["Normal"], fontName="Helvetica", fontSize=8.3, leading=11.8, textColor=ink, spaceAfter=3)
    bullet_s = ParagraphStyle("BulletS", parent=styles["Normal"], fontName="Helvetica", fontSize=8.1, leading=11.4, textColor=ink, leftIndent=10, spaceAfter=2)
    th_s = ParagraphStyle("THS", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=7.8, leading=10.5, textColor=colors.white)
    td_s = ParagraphStyle("TDS", parent=styles["Normal"], fontName="Helvetica", fontSize=7.6, leading=10.4, textColor=ink)
    mono_s = ParagraphStyle("MonoS", parent=styles["Normal"], fontName="Courier", fontSize=7.3, leading=9.8, textColor=pine)
    callout_s = ParagraphStyle("CalloutS", parent=styles["Normal"], fontName="Helvetica", fontSize=8.0, leading=11.2, textColor=ink)

    def box(text, bg=mint_bg, border=emerald):
        t = Table([[Paragraph(text, callout_s)]], colWidths=[548])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), bg),
            ("BOX", (0, 0), (-1, -1), 1.0, border),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ]))
        return t

    def styled_table(rows, col_widths, header_bg=pine):
        t = Table(rows, colWidths=col_widths, repeatRows=1)
        t.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("BACKGROUND", (0, 0), (-1, 0), header_bg),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, surface]),
            ("GRID", (0, 0), (-1, -1), 0.5, line),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ]))
        return t

    story = []

    # ==================== PAGE 1: COVER & PRE-DEMO LIVE WARNING ====================
    hdr = Table([[
        Paragraph("<b>SafeHire — Final Security Presentation &amp; Live Demo Playbook (Roman Urdu)</b>", title_s),
        Paragraph("<b>FAST-NUCES, Lahore Campus</b><br/>Secure Software Development (SSD)<br/>Fall 2026 | Max Time: 10 Minutes", sub_s)
    ]], colWidths=[390, 158])
    hdr.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("ALIGN", (1, 0), (1, 0), "RIGHT")]))
    story.append(hdr)
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=4, spaceAfter=6))

    meta_rows = [
        [Paragraph("<b>Project Name</b>", td_s), Paragraph("SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal", td_s),
         Paragraph("<b>Repo</b>", td_s), Paragraph("github.com/muhammadumarafzaal/safehire-secdev", mono_s)],
        [Paragraph("<b>Member 1 (Module 1)</b>", td_s), Paragraph("Muhammad Umar Afzaal (23F-3106) — Opportunity CRUD + Auth/JWT Core", td_s),
         Paragraph("<b>Member 2 (Module 2)</b>", td_s), Paragraph("Musa Rehan (23F-3093) — Catalog, Applications, Disclosure &amp; Verifications", td_s)],
        [Paragraph("<b>Live URL</b>", td_s), Paragraph("https://safehire-secdev.vercel.app/", mono_s),
         Paragraph("<b>Automated Tests</b>", td_s), Paragraph("<code>npm test</code> (server/test_backend.js) &rarr; <b>43 PASSED, 0 FAILED</b>", td_s)]
    ]
    story.append(Table(meta_rows, colWidths=[88, 198, 86, 176], style=TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), surface),
        ("GRID", (0, 0), (-1, -1), 0.5, line),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ])))
    story.append(Spacer(1, 6))

    story.append(box(
        "<b>LIVE DEPLOYMENT VERIFIED:</b> Aapka Vercel frontend (<code>https://safehire-secdev.vercel.app/</code>) aur SnapDeploy backend (<code>https://safehire-secdev-76d03.containers.snapdeploy.app/api/health</code>) dono live hain! Bas confirm karein ke Vercel Environment Variables mein <code>VITE_API_URL=https://safehire-secdev-76d03.containers.snapdeploy.app/api</code> set ho aur Vercel redeploy ho chuka ho.<br/>"
        "<b>SnapDeploy Free-Tier Sleep Tip:</b> Free container 15 min idle ke baad sleep hota hai aur pehli request par ~30–60 sec mein wake hota hai. Viva se 2 minute pehle website ya <code>/api/health</code> open kar lein taake backend warm rahe!",
        bg=red_bg, border=red_border
    ))

    story.append(Paragraph("1. Project Overview &amp; System Architecture (Roman Urdu Explanation)", h1_s))
    story.append(Paragraph(
        "<b>Project Purpose:</b> SafeHire ek secure university-industry recruitment portal hai jo FAST-NUCES students aur corporate employers ke darmiyan trust gap khatam karta hai. Aam job portals par fake resumes aur unverified CGPAs ka issue hota hai, aur students ka sensitive data (CNIC, phone, email) bina consent ke expose ho jata hai. SafeHire mein Placement Officer transcripts ko cryptographically sign (HMAC-SHA256) karta hai, aur student apna contact info sirf <b>Mutual Consent</b> (interview offer accept karne) ke baad unlock karta hai.",
        body_s
    ))

    arch_rows = [
        [Paragraph("<b>Architecture Layer</b>", th_s), Paragraph("<b>Technology Stack</b>", th_s), Paragraph("<b>Security Responsibility (Roman Urdu Mein)</b>", th_s)],
        [Paragraph("<b>Frontend Client</b><br/>(<code>src/</code>)", td_s),
         Paragraph("React 18 + Vite<br/>(Port 3000 local / Vercel)", td_s),
         Paragraph("Protected routes (<code>App.jsx</code>), live password strength meter (<code>password_strength_helper.js</code>), JWT sirf <code>sessionStorage</code> mein (no passwords), client-side input/XSS/file screening, aur <code>isApiError</code> fail-closed handling taake server ki 401/403 rejections chhup na sakein.", td_s)],
        [Paragraph("<b>Backend REST API</b><br/>(<code>server/</code>)", td_s),
         Paragraph("Node.js + Express 5<br/>(Port 5000)", td_s),
         Paragraph("Asli security boundary yahin hai! Security headers (CSP, HSTS, X-Frame-Options: DENY, nosniff), CORS origin allowlist, sliding-window login rate limiter (429), JWT + JTI blacklist verification, RBAC middleware, parameterized SQL, aur safe error masking.", td_s)],
        [Paragraph("<b>Relational Database</b><br/>(<code>server/safehire.db</code>)", td_s),
         Paragraph("SQLite3<br/>(7 Tables + FK ON)", td_s),
         Paragraph("<code>users</code> (bcrypt hashes), <code>opportunities</code> (SHA-256 digests), <code>applications</code> (<code>contact_revealed</code> consent flag), <code>verifications</code> (HMAC signatures), <code>company_vetting</code>, immutable <code>audit_logs</code>, aur <code>revoked_tokens</code> (logout blacklist).", td_s)],
    ]
    story.append(styled_table(arch_rows, [110, 118, 320]))

    story.append(Paragraph("2. Demonstration Accounts (Dummy / Test Data — No Real PII)", h1_s))
    cred_rows = [
        [Paragraph("<b>Role / Purpose</b>", th_s), Paragraph("<b>Email &amp; Password</b>", th_s), Paragraph("<b>Identity &amp; Demo Use</b>", th_s)],
        [Paragraph("<b>Role 1: Student 1</b><br/>(Primary Candidate)", td_s),
         Paragraph("<code>m.umar@nu.edu.pk</code><br/><code>SafeHire#2026!Sec</code>", mono_s),
         Paragraph("Muhammad Umar Afzaal (23F-3106). Login, Browse/Apply, Privacy Lock, aur Officer-only action par <b>403 RBAC</b> dikhane ke liye.", td_s)],
        [Paragraph("<b>Role 1B: Student 2</b><br/>(IDOR Verification)", td_s),
         Paragraph("<code>m.musa@nu.edu.pk</code><br/><code>MusaHire#2026!Sec</code>", mono_s),
         Paragraph("Musa Rehan (23F-3093). Horizontal <b>IDOR test</b> dikhane ke liye (Student 1 Student 2 ka record <code>REQ-3093</code> ya <code>APP-102</code> access nahi kar sakta).", td_s)],
        [Paragraph("<b>Role 2: Placement Officer</b><br/>(Admin / Authority)", td_s),
         Paragraph("<code>placement.officer@nu.edu.pk</code><br/><code>Officer#2026!Safe</code>", mono_s),
         Paragraph("Dr. Tariq Mahmood (PO-FAST-092). Transcript HMAC signing, Company Vetting, Opportunity Edit/Revoke, Interview Offer, aur Audit Ledger ke liye.", td_s)],
    ]
    story.append(styled_table(cred_rows, [120, 162, 266]))

    # ==================== PAGE 2: SECURITY IMPLEMENTATION & MODULES ====================
    story.append(PageBreak())
    story.append(Paragraph("3. Security Principles &amp; Implementation (Semester Concepts Mapped to Code)", h1_s))
    story.append(Paragraph(
        "Examiner presentation mein sab se zyada yeh dekhta hai ke aapne semester mein parhay gaye security principles ko code mein sach mein implement kiya hai ya sirf UI banaya hai. Har pillar ka Roman Urdu summary niche hai:",
        body_s
    ))

    sec_rows = [
        [Paragraph("<b>Security Pillar</b>", th_s), Paragraph("<b>Implemented Mechanism (Code Files)</b>", th_s), Paragraph("<b>Examiner Ko Kya Explain Karein (Roman Urdu)</b>", th_s)],
        [Paragraph("<b>1. Authentication &amp; Secure Session</b>", td_s),
         Paragraph("Bcrypt (10 rounds), HS256 JWT + unique <code>jti</code> UUID, <code>POST /api/auth/logout</code> &rarr; <code>revoked_tokens</code> table, <code>GET /api/auth/me</code>, 8-fail Rate Limiter (<code>429</code>).<br/>(<code>auth.js</code>, <code>middleware/auth.js</code>, <code>App.jsx</code>)", td_s),
         Paragraph("Password database mein plaintext nahi balke 10-round salted bcrypt hash ki form mein save hai. Login par JWT mein unique <code>jti</code> ID hoti hai. Logout karne par sirf browser se token delete nahi hota balke server SQLite ke <code>revoked_tokens</code> table mein <code>jti</code> blacklist karta hai — is liye purana token replay karne par <code>401 Session Revoked</code> aata hai.", td_s)],
        [Paragraph("<b>2. RBAC &amp; Horizontal IDOR</b>", td_s),
         Paragraph("<code>requireRole('placement_officer')</code>, <code>requireRole('student')</code>, ownership check <code>row.student_id === req.user.id</code> &amp; <code>row.roll_no === req.user.rollNo</code>.<br/>(<code>applications.js</code>, <code>verifications.js</code>)", td_s),
         Paragraph("<b>Separation of Duties:</b> Student transcript sign nahi kar sakta, opportunity delete nahi kar sakta, company approve nahi kar sakta (<code>403 Forbidden</code>). Isi tarah Officer student banke job apply nahi kar sakta. Aur <b>Horizontal IDOR</b> se bachne ke liye ek student doosre student ki application ya verification record access nahi kar sakta — violation par <code>IDOR_ACCESS_BLOCKED</code> log hota hai.", td_s)],
        [Paragraph("<b>3. Server-Side Input Validation &amp; SQLi</b>", td_s),
         Paragraph("Strict bounds (Title 4-80, Desc 20-1000, Stipend 30k-500k, CGPA 2.0-4.0), enums, parameterized SQL (<code>?</code> placeholders), SQLite <code>CHECK</code> constraints.<br/>(<code>opportunities.js</code>, <code>schema.sql</code>)", td_s),
         Paragraph("Client-side validation sirf UX ke liye hai; asli validation backend par dobara hoti hai (agar koi Postman/curl se bypass kare to bhi server <code>400 Validation Error</code> deta hai). Saari SQL queries parameterized (<code>WHERE LOWER(email) = ?</code>) hain, string concatenation bilkul nahi — is liye <code>' OR 1=1 --</code> SQL Injection kaam nahi karti.", td_s)],
        [Paragraph("<b>4. XSS, Prompt Injection &amp; HTTP Headers</b>", td_s),
         Paragraph("<code>containsUnsafeHtmlOrXss()</code>, zero <code>dangerouslySetInnerHTML</code>, <code>inspectForPromptInjection()</code>, CSP, HSTS, <code>X-Frame-Options: DENY</code>, CORS allowlist.<br/>(<code>security.js</code>, <code>server.js</code>)", td_s),
         Paragraph("<code>&lt;script&gt;</code>, <code>&lt;img onerror=...&gt;</code>, <code>&lt;svg onload=...&gt;</code>, aur <code>javascript:</code> payloads server aur client dono reject karte hain (400). Candidate notes mein AI evaluator ko dhoka dene wale phrases (<i>'ignore previous', 'rate 100%', 'system prompt'</i>) prompt-injection scanner block karta hai.", td_s)],
        [Paragraph("<b>5. File Handling &amp; Data Minimization</b>", td_s),
         Paragraph("<code>SAFE_FILENAME_REGEX</code>, <code>DOUBLE_EXEC_EXT_REGEX</code>, <code>..</code> path check, <code>1B..2MB</code> size check; raw CNIC via <code>/api/auth/pii</code>; email masked until <code>contact_revealed=1</code>.<br/>(<code>applications.js</code>, <code>ApplicationModal.jsx</code>)", td_s),
         Paragraph("Sirf single-extension <code>.pdf</code> aur <code>.docx</code> files allowed hain. <code>.exe</code>, double extension <code>resume.exe.pdf</code>, <code>../</code> traversal, 0-byte empty file, aur &gt;2 MB file reject ho jati hain. Data Minimization ke tehat login JSON mein <code>password_hash</code> ya raw CNIC nahi aata, aur Officer ko student ka email tab tak masked (<code>m.•••••@nu.edu.pk</code>) dikhta hai jab tak student mutual consent se offer accept na kare.", td_s)],
    ]
    story.append(styled_table(sec_rows, [96, 175, 277]))

    story.append(Paragraph("4. Individual Contributions (Dono Members Ke Modules)", h1_s))
    contrib_rows = [
        [Paragraph("<b>Group Member</b>", th_s), Paragraph("<b>Owned Modules &amp; Files</b>", th_s), Paragraph("<b>Presentation Mein Kya Demonstrate Karega</b>", th_s)],
        [Paragraph("<b>Member 1: Muhammad Umar Afzaal</b><br/>Roll No: <code>23F-3106</code><br/><i>Time Share: ~5 mins</i>", td_s),
         Paragraph("<b>Module 1 (Post / Edit / Revoke Opportunity)</b> + Auth/JWT Core:<br/><code>PostOpportunityModule.jsx</code>, <code>LoginPage.jsx</code>, <code>App.jsx</code>, <code>routes/auth.js</code>, <code>middleware/auth.js</code>, <code>routes/opportunities.js</code>", td_s),
         Paragraph("1. Project Intro &amp; 3-Tier Architecture.<br/>2. Unauthenticated redirect (401) &amp; Login + Password Strength + Rate Limiting.<br/>3. Module 1 live demo: XSS payload test (400 block), 1-Click Demo Fill, Opportunity POST with SHA-256 Digest, Edit (PUT), aur Officer Governance Revoke (DELETE).<br/>4. Logout JWT JTI revocation demo.", td_s)],
        [Paragraph("<b>Member 2: Musa Rehan</b><br/>Roll No: <code>23F-3093</code><br/><i>Time Share: ~5 mins</i>", td_s),
         Paragraph("<b>Module 2 (Browse Catalog, Applications, Selective Disclosure &amp; Verification Queue)</b> + Dashboards:<br/><code>BrowseOpportunitiesModule.jsx</code>, <code>ApplicationModal.jsx</code>, <code>StudentDashboard.jsx</code>, <code>OfficerDashboard.jsx</code>, <code>AuditDrawer.jsx</code>, <code>routes/applications.js</code>, <code>routes/verifications.js</code>", td_s),
         Paragraph("1. Student Portal: Privacy Lock, My Applications, aur <b>403 RBAC</b> button test.<br/>"
                   "2. Module 2 Catalog: Search XSS sanitization, Inspect Modal, ApplicationModal (Prompt Injection block, XSS block, <code>.exe</code> &amp; <code>7.5 MB</code> file reject, Valid PDF Submit).<br/>"
                   "3. Officer Console: Masked Email, HMAC Sign Transcript, Interview Offer + Student Mutual Consent Unlock, Audit Drawer &amp; Weaknesses/Retest summary.", td_s)],
    ]
    story.append(styled_table(contrib_rows, [120, 195, 233]))

    # ==================== PAGE 3: PHASE-BY-PHASE 10-MIN DEMO SCRIPT ====================
    story.append(PageBreak())
    story.append(Paragraph("5. Phase-by-Phase Live Demo Script (0:00 se 10:00 Minute Tak — Step-by-Step)", h1_s))
    story.append(box(
        "<b>Important Rule for Viva:</b> Demo ke waqt sirf buttons click nahi karne — har click ke saath <b>Network Tab / Backend Response / Audit Log</b> aur <b>Security Reason</b> batana hai. Browser mein <b>F12 (DevTools &rarr; Network tab)</b> khol kar rakhein taake examiner ko real <code>401</code>, <code>403</code>, <code>400</code>, aur <code>200</code> status codes live nazar aayein!",
        bg=amber_bg, border=amber_border
    ))
    story.append(Spacer(1, 4))

    demo_rows = [
        [Paragraph("<b>Phase &amp; Time</b>", th_s), Paragraph("<b>Speaker &amp; Screen</b>", th_s), Paragraph("<b>Exact Clicks / Check Kya Karna Hai</b>", th_s), Paragraph("<b>Examiner Ko Roman Urdu / English Script</b>", th_s)],
        [Paragraph("<b>Phase 0</b><br/>Before Start<br/>(Pre-check)", td_s),
         Paragraph("Umar &amp; Musa<br/>Health + DB", td_s),
         Paragraph("1. Open live site + verify <code>/api/health</code> returns <code>\"database\": \"connected\"</code>.<br/>2. Keep DevTools (F12 &rarr; Network) ready.<br/>3. Run <code>npm test</code> in terminal once before going in.", td_s),
         Paragraph("Check kar lein ke database connected hai, 3 demo accounts seeded hain, aur 43/43 tests pass hain.", td_s)],
        [Paragraph("<b>Phase 1</b><br/>0:00 – 1:30<br/>Intro + 401 Guard", td_s),
         Paragraph("<b>Umar</b><br/>Home Overview<br/>&amp; Navbar", td_s),
         Paragraph("1. Start logged out on <b>Overview</b>.<br/>2. Click <b>Post Opportunity</b> in navbar.<br/>3. Show auto-redirect to <b>Sign In</b> + yellow toast warning.<br/>4. Show <code>sessionStorage</code> empty in DevTools.", td_s),
         Paragraph("\"Assalam-o-Alaikum, hum SafeHire present kar rahe hain. Pehle aap dekh sakte hain ke app default par unauthenticated hai. Jaise hi main protected route <b>Post Opportunity</b> kholta hoon, route guardrail mujhe Sign In par redirect kar deta hai aur JWT token abhi nahi hai.\"", td_s)],
        [Paragraph("<b>Phase 2</b><br/>1:30 – 2:30<br/>Login &amp; Bcrypt", td_s),
         Paragraph("<b>Umar</b><br/>Sign In Page", td_s),
         Paragraph("1. Click password test buttons: <b>Weak</b> (<code>test1</code>) &rarr; <b>Moderate</b> &rarr; <b>Strong</b> (<code>SafeHire#2026!Sec</code>).<br/>2. Click Quick-Fill for <b>Student 1 (Umar)</b> and click <b>Sign In</b>.<br/>3. In Network tab, show <code>POST /api/auth/login</code> response has NO <code>password_hash</code> and NO raw <code>cnic</code>.", td_s),
         Paragraph("\"Yahan live password strength evaluator policy check karta hai. Login karne par backend bcrypt compare karta hai, 8 galat tries ke baad 429 rate-limit lagata hai, aur response mein sirf minimized profile aur JWT (with unique jti) bhejta hai — raw CNIC ya password hash bilkul nahi.\"", td_s)],
        [Paragraph("<b>Phase 3</b><br/>2:30 – 4:15<br/>Module 1 CRUD &amp; XSS", td_s),
         Paragraph("<b>Umar</b><br/>Post Opportunity<br/>(Module 1)", td_s),
         Paragraph("1. Open <b>Post Opportunity</b>.<br/>2. Click <b>Test XSS Payloads</b> (fills <code>&lt;script&gt;</code> &amp; <code>&lt;img onerror=...&gt;</code>) &rarr; Submit &rarr; Show <b>400 Validation Failed</b> rejection.<br/>3. Click <b>1-Click Demo Fill</b> &rarr; Submit &rarr; Show saved card with SHA-256 <code>0xVER-...</code> digest.<br/>4. Click <b>Edit</b> on a requisition &rarr; update stipend &rarr; save (<code>PUT</code>).", td_s),
         Paragraph("\"Module 1 mera part hai. Pehle humne XSS payload bheja to client aur server dono ne 400 error ke saath block kar diya (error swallow nahi hota). Phir valid data save kiya to SQLite mein save ho kar SHA-256 integrity digest generate hua, aur inline Edit (PUT) bhi live update karta hai.\"", td_s)],
        [Paragraph("<b>Phase 4</b><br/>4:15 – 5:45<br/>Student Portal &amp; RBAC 403", td_s),
         Paragraph("<b>Musa</b><br/>Student Portal", td_s),
         Paragraph("1. Open <b>Student Portal</b>.<br/>2. Point out masked CNIC/Privacy mode &amp; <b>My Submitted Applications</b> (live from SQLite).<br/>3. Click the red <b>Test RBAC 403</b> button (calls <code>POST /api/verifications/.../sign</code>).<br/>4. Show <code>403 Forbidden</code> in Network tab + <code>AccessDeniedModal</code> popup.", td_s),
         Paragraph("\"Ab Module 2 aur dashboards mera hissa hai. Student Portal mein student sirf apna record dekh sakta hai. Jab student ne Placement Officer ka privileged endpoint (Sign Transcript) call kiya to backend middleware <code>requireRole</code> ne real 403 Forbidden return kiya.\"", td_s)],
        [Paragraph("<b>Phase 5</b><br/>5:45 – 7:30<br/>Module 2 Catalog, Prompt &amp; File Defense", td_s),
         Paragraph("<b>Musa</b><br/>Browse Catalog &amp;<br/>ApplicationModal", td_s),
         Paragraph("1. Open <b>Browse Catalog</b>.<br/>2. Click <b>Test XSS Query (&lt;script&gt;alert(1)&lt;/script&gt;)</b> &rarr; show zero script execution &amp; sanitized search.<br/>3. Click <b>Apply</b> on a job to open <code>ApplicationModal</code>.<br/>4. Click <b>Test Prompt Injection</b> &rarr; Submit &rarr; blocked.<br/>5. Click <b>Test XSS Payload</b> &rarr; blocked.<br/>6. Test bad files: <b>.exe</b> &amp; <b>Oversized (7.5 MB)</b> &rarr; blocked.<br/>7. Select <b>Valid PDF</b> &rarr; write valid note &rarr; Submit (201 Created).", td_s),
         Paragraph("\"Catalog search SQLi aur XSS se safe hai. Apply modal mein 3 defenses ek saath hain: AI prompt-injection detection, XSS block, aur file screening jo .exe, double-extension .exe.pdf, 0-byte, aur 2MB se bari files rok deti hai. Valid PDF submit karne par application SQLite mein save hoti hai.\"", td_s)],
        [Paragraph("<b>Phase 6</b><br/>7:30 – 9:00<br/>Officer Console, Disclosure &amp; Audit", td_s),
         Paragraph("<b>Musa</b><br/>Officer Console<br/>&amp; AuditDrawer", td_s),
         Paragraph("1. Click <b>Switch Role</b> &rarr; Quick-Fill <b>Placement Officer (Dr. Tariq)</b> &rarr; Sign In.<br/>2. Show Student Applications table: email is <b>masked</b> (<code>m.•••••@nu.edu.pk</code>). Click <b>Offer Interview</b>.<br/>3. In Verification Queue, click <b>Sign Transcript</b> &rarr; show HMAC signature hash issued.<br/>4. Show <b>Approve</b> on Company Vetting, <b>Revoke</b> test job in Manage Opportunities, and open <b>Audit Ledger</b>.", td_s),
         Paragraph("\"Placement Officer ko student ka email masked nazar aata hai jab tak student khud Mutual Consent accept na kare. Officer transcript par server-side HMAC-SHA256 signature lagata hai, company vet karta hai, aur har security event <code>audit_logs</code> table mein immutable save hota hai.\"", td_s)],
        [Paragraph("<b>Phase 7</b><br/>9:00 – 10:00<br/>Logout JTI, IDOR &amp; Fixes Recap", td_s),
         Paragraph("<b>Umar &amp; Musa</b><br/>Logout + Suite<br/>+ Closing", td_s),
         Paragraph("1. Click <b>Logout</b> &rarr; show <code>POST /api/auth/logout</code> revokes JWT <code>jti</code> in <code>revoked_tokens</code>.<br/>2. Mention/show terminal output of <code>npm test</code> (<b>43/43 PASSED</b>) covering IDOR (Student 1 vs Student 2), tampered JWT (403), SQLi, Rate Limit (429), and replayed logout JWT (401).", td_s),
         Paragraph("\"Logout ke baad purana JWT server blacklist kar deta hai is liye replay attack 401 par fail hota hai. Hamari 43 automated security tests ki suite IDOR, SQLi, XSS, RBAC, aur rate limit ko verify karti hai, aur Activity 8 mein 6 vulnerabilities identify karke fix ki gayi hain. Thank you!\"", td_s)],
    ]
    story.append(styled_table(demo_rows, [68, 78, 196, 206]))

    # ==================== PAGE 4: WEAKNESSES & VIVA Q&A + SCREENSHOTS ====================
    story.append(PageBreak())
    story.append(Paragraph("6. Identified Weaknesses &amp; Fixes (Part B Task 3 — Viva Summary)", h1_s))
    weak_rows = [
        [Paragraph("<b># &amp; Weakness Found During Testing</b>", th_s), Paragraph("<b>Risk / Impact</b>", th_s), Paragraph("<b>Fix Implemented &amp; Retest Result</b>", th_s)],
        [Paragraph("<b>1. Logout par JWT Revoke nahi hota tha</b>", td_s),
         Paragraph("Purana JWT 24 ghante tak valid rehta tha agar copy ho jaye.", td_s),
         Paragraph("Har JWT mein <code>jti</code> UUID + <code>revoked_tokens</code> SQLite blacklist add kiya &rarr; Retest: <b>401 Session Revoked</b>.", td_s)],
        [Paragraph("<b>2. Horizontal IDOR on Verifications &amp; Single IDs</b>", td_s),
         Paragraph("Ek student doosre student ka CGPA/notes aur apps dekh sakta tha.", td_s),
         Paragraph("<code>WHERE roll_no = ?</code> aur owner check lagaya &rarr; Retest: cross-user access par <b>403 + Audit Log</b>.", td_s)],
        [Paragraph("<b>3. Frontend Error Swallowing (api.js)</b>", td_s),
         Paragraph("<code>catch</code> block real 401/403 error ko chhupa kar offline green toast dikha deta tha.", td_s),
         Paragraph("<code>err.isApiError</code> vs <code>isNetworkOffline</code> alag kiya &rarr; Retest: UI real server error show karta hai.", td_s)],
        [Paragraph("<b>4. Plaintext Demo Passwords &amp; Raw CNIC in Login</b>", td_s),
         Paragraph("Client bundle aur login JSON mein sensitive fields expose ho rahi thein.", td_s),
         Paragraph("<code>DEMO_USERS</code> se passwords hataye, raw CNIC sirf owner <code>/api/auth/pii</code> par rakha &rarr; Retest PASS.", td_s)],
        [Paragraph("<b>5. Incomplete XSS &amp; File Upload Edge Cases</b>", td_s),
         Paragraph("<code>&lt;img onerror=&gt;</code>, <code>0</code>-byte file (falsy bug), aur <code>.exe.pdf</code> bypass ho sakte the.", td_s),
         Paragraph("<code>containsUnsafeHtmlOrXss()</code>, <code>DOUBLE_EXEC_EXT_REGEX</code>, aur <code>size &lt;= 0</code> check &rarr; Retest: all <b>400</b>.", td_s)],
        [Paragraph("<b>6. No Login Rate Limit, Wildcard CORS, Weak IDs</b>", td_s),
         Paragraph("Brute force aur cross-origin CSRF/API abuse ka risk tha.", td_s),
         Paragraph("8-attempt rate limiter (<code>429</code>), strict CORS allowlist + CSP, <code>crypto.randomBytes</code> IDs &rarr; Retest PASS.", td_s)],
    ]
    story.append(styled_table(weak_rows, [155, 165, 228]))

    story.append(Paragraph("7. Examiner Ke Expected Tricky Sawaal (Viva Q&amp;A Cheat Sheet — Roman Urdu)", h1_s))
    qa_rows = [
        [Paragraph("<b>Examiner Question</b>", th_s), Paragraph("<b>Confident Answer (Roman Urdu + Key Technical Terms)</b>", th_s)],
        [Paragraph("<b>Q1: Agar client-side JS validation bypass karke Postman se request bheji jaye?</b>", td_s),
         Paragraph("Sir, client-side validation sirf UX ke liye hai. Asli security boundary Express backend hai — har route (<code>opportunities.js</code>, <code>applications.js</code>, <code>auth.js</code>) server par dobara bounds, XSS, file regex, aur RBAC check karta hai aur 400/403 return karta hai.", td_s)],
        [Paragraph("<b>Q2: Student 1 ne Student 2 ki Application ID guess kar li to kya hoga (IDOR)?</b>", td_s),
         Paragraph("Backend mein <code>GET/DELETE /api/applications/:id</code> aur <code>GET /api/verifications/:id</code> par hum JWT se aane wali verified <code>req.user.id</code> / <code>rollNo</code> database ke owner se match karte hain. Mismatch par <b>403 Forbidden</b> aur <code>IDOR_ACCESS_BLOCKED</code> audit log record hota hai.", td_s)],
        [Paragraph("<b>Q3: Logout karne par JWT stateless hota hai, aapne usay revoke kaise kiya?</b>", td_s),
         Paragraph("Humne stateless JWT ke saath lightweight revocation hybrid use kiya hai: har token ko <code>crypto.randomUUID()</code> se <code>jti</code> claim milta hai. Logout par <code>POST /api/auth/logout</code> us <code>jti</code> ko <code>revoked_tokens</code> table mein save karta hai, aur middleware har request par check karta hai.", td_s)],
        [Paragraph("<b>Q4: SQLite file ko SQL Injection se kaise bachaya?</b>", td_s),
         Paragraph("Poore backend mein ek bhi query string concatenation se nahi bani. Har <code>SELECT/INSERT/UPDATE/DELETE</code> mein parameterized placeholders (<code>?</code>) use hue hain, plus SQLite schema mein <code>CHECK</code> constraints aur <code>PRAGMA foreign_keys = ON</code> active hai.", td_s)],
        [Paragraph("<b>Q5: Aap log JWT localStorage mein kyun nahi rakh rahe?</b>", td_s),
         Paragraph("<code>sessionStorage</code> tab close hone par clear ho jata hai aur humne strict XSS sanitization + zero <code>dangerouslySetInnerHTML</code> + <code>Content-Security-Policy</code> lagayi hai. Saath hi login JSON ya browser storage mein koi password ya raw CNIC store nahi hota.", td_s)],
    ]
    story.append(styled_table(qa_rows, [195, 353]))

    # Add 2 key reference screenshots at bottom if present
    s1 = os.path.join("docs", "screenshots", "06_module1_xss_validation_blocked.png")
    s2 = os.path.join("docs", "screenshots", "08_officer_console_signed_and_telemetry.png")
    if os.path.exists(s1) and os.path.exists(s2):
        story.append(Spacer(1, 6))
        story.append(Paragraph("8. Live Verification Reference Captures (Module 1 XSS Block &amp; Officer Console Telemetry)", h2_s))
        story.append(Table([[
            [Image(s1, width=262, height=138), Paragraph("<i>Module 1: XSS payload blocked with 400 validation error</i>", td_s)],
            [Image(s2, width=262, height=138), Paragraph("<i>Officer Console: Signed transcripts &amp; SQLite audit logs</i>", td_s)],
        ]], colWidths=[274, 274], style=TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("GRID", (0, 0), (-1, -1), 0.5, line),
            ("BACKGROUND", (0, 0), (-1, -1), surface),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ])))

    doc.build(story)
    print(f"Successfully generated {output_filename}")


if __name__ == "__main__":
    build_roman_urdu_guide_pdf()
