import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak, Image
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_8_pdf(output_filename="SafeHire_Final_Activity_8_Submission_Report.pdf"):
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        leftMargin=28,
        rightMargin=28,
        topMargin=24,
        bottomMargin=24
    )
    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")
    emerald = colors.HexColor("#1F7A63")
    danger = colors.HexColor("#C0392B")

    title_style = ParagraphStyle('DocTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=14, leading=17, textColor=pine)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Helvetica', fontSize=8, leading=11, textColor=ink_muted)
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9.5, leading=12.5, textColor=pine, spaceBefore=6, spaceAfter=3)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.3, leading=9.8, textColor=ink)
    th_style = ParagraphStyle('TableHeader', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.3, leading=9.8, textColor=colors.white)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=7.0, leading=9.4, textColor=ink)
    mono_style = ParagraphStyle('MonoCode', parent=styles['Normal'], fontName='Courier', fontSize=6.5, leading=8.5, textColor=pine)

    story = []

    # ================= PAGE 1: METADATA, PART A & CONTRIBUTIONS =================
    header = Table([[
        Paragraph("<b>Final Activity 8 — Final Project Completion, Security Testing &amp; Validation</b>", title_style),
        Paragraph("<b>FAST-NUCES, Lahore</b><br/>Secure Software Development (SSD)<br/>Fall 2026 Final Submission", subtitle_style)
    ]], colWidths=[390, 166])
    header.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT')]))
    story.append(header)
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=3, spaceAfter=5))

    meta_table = Table([
        [Paragraph("<b>Project:</b> SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal", body_style), Paragraph("<b>Repository:</b> github.com/muhammadumarafzaal/safehire-secdev", mono_style)],
        [Paragraph("<b>Member 1 (Module 1):</b> Muhammad Umar Afzaal (23F-3106)", body_style), Paragraph("<b>Member 2 (Module 2):</b> Musa Rehan (23F-3093)", body_style)],
        [Paragraph("<b>Database &amp; Backup:</b> <code>server/safehire.db</code>, <code>schema.sql</code>, <code>seed.js</code>, <code>safehire_backup.sql</code>", body_style), Paragraph("<b>Automated Suite:</b> <code>npm test</code> &rarr; <b>43 PASSED, 0 FAILED</b>", body_style)]
    ], colWidths=[286, 270])
    meta_table.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(meta_table)

    story.append(Paragraph("Part A — Incomplete Development Work Identified &amp; Completed", h1_style))
    part_a_rows = [
        [Paragraph("<b>Module / Owner</b>", th_style), Paragraph("<b>Gaps Identified in Review (Task 1)</b>", th_style), Paragraph("<b>Completed Development &amp; Integration (Tasks 2–3)</b>", th_style)],
        [
            Paragraph("<b>Module 1: Opportunities &amp; Auth Core</b><br/><i>Muhammad Umar Afzaal (23F-3106)</i>", body_style),
            Paragraph("1. No UI controls for Update (PUT) or Delete (DELETE) despite backend DELETE endpoint.<br/>2. <code>App.jsx</code> auto-logged in without JWT and left <code>post-job</code> unguarded.<br/>3. No logout JTI revocation or login rate limiting.", body_style),
            Paragraph("Implemented <code>PUT /api/opportunities/:id</code>, inline Edit/Revoke buttons in <code>PostOpportunityModule.jsx</code>, and Officer Requisition Governance table. Removed passwordless auto-login, added <code>/api/auth/me</code> restoration, guarded <code>post-job</code>, and built <code>POST /api/auth/logout</code> JTI blacklist + rate limiter (429).", body_style)
        ],
        [
            Paragraph("<b>Module 2: Catalog, Apps &amp; Verif.</b><br/><i>Musa Rehan (23F-3093)</i>", body_style),
            Paragraph("1. <code>BrowseOpportunitiesModule</code> Apply buttons only triggered a mock toast instead of <code>ApplicationModal</code>.<br/>2. <code>StudentDashboard</code> hardcoded count=4, local offer state, and static PII.<br/>3. <code>OfficerDashboard</code> ignored live <code>/verifications</code>, company persistence, apps review, and <code>audit_logs</code>.", body_style),
            Paragraph("Wired Browse cards &amp; Inspection modal directly to <code>ApplicationModal</code> &amp; <code>POST /api/applications</code>. Connected <code>StudentDashboard</code> to live SQLite applications, withdrawal (<code>DELETE</code>), and persisted Contact-Unlock (<code>PATCH /offer</code>, <code>/accept</code>). Wired <code>OfficerDashboard</code> &amp; <code>AuditDrawer</code> to live DB verifications, <code>company_vetting</code>, applications, and <code>audit_logs</code>; seeded 2nd student (<code>23F-3093</code>).", body_style)
        ]
    ]
    t_a = Table(part_a_rows, colWidths=[115, 195, 246])
    t_a.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4)]))
    story.append(t_a)

    story.append(Paragraph("Part B (Task 3) — Security Weaknesses Identified &amp; Corrective Measures", h1_style))
    weak_rows = [
        [Paragraph("<b>Affected Component</b>", th_style), Paragraph("<b>Weakness &amp; Discovery Method</b>", th_style), Paragraph("<b>Security Impact</b>", th_style), Paragraph("<b>Corrective Action Implemented</b>", th_style)],
        [Paragraph("<code>auth.js</code>, <code>middleware/auth.js</code>", body_style), Paragraph("<b>No server-side logout revocation:</b> Replaying JWT after logout still returned 200 OK.", body_style), Paragraph("Stolen/residual JWTs remain valid for 24h after sign-out.", body_style), Paragraph("Added <code>jti</code> claims, <code>revoked_tokens</code> table, <code>POST /api/auth/logout</code>, and middleware check (401).", body_style)],
        [Paragraph("<code>verifications.js</code>, <code>applications.js</code>", body_style), Paragraph("<b>Horizontal IDOR:</b> <code>GET /verifications</code> returned all peers' GPAs/notes to any student; no per-ID ownership checks.", body_style), Paragraph("Students could read peers' private academic notes/statuses.", body_style), Paragraph("Scoped student <code>GET /verifications</code> to own <code>roll_no</code>; added <code>GET /:id</code> &amp; ownership 403 guards.", body_style)],
        [Paragraph("<code>api.js</code>, <code>PostOpportunity</code>, <code>ApplicationModal</code>, <code>OfficerDash</code>", body_style), Paragraph("<b>Error swallowing bypassed 401/403:</b> <code>catch</code> blocks executed offline fallback on HTTP rejections.", body_style), Paragraph("Unauthorized/invalid calls appeared to succeed in UI.", body_style), Paragraph("Classified <code>isApiError</code> vs <code>isNetworkOffline</code>; UI surfaces real 400/401/403 rejections.", body_style)],
        [Paragraph("<code>demoUsers.js</code>, <code>auth.js</code>", body_style), Paragraph("<b>Plaintext passwords &amp; raw CNIC exposure:</b> Passwords bundled in <code>DEMO_USERS</code>; raw CNIC returned on <code>/login</code>.", body_style), Paragraph("Exposes credentials in client memory and unnecessary PII in JSON.", body_style), Paragraph("Removed passwords from <code>DEMO_USERS</code>; omitted raw CNIC from <code>/login</code>; added owner-only <code>/api/auth/pii</code>.", body_style)],
        [Paragraph("<code>opportunities.js</code>, <code>applications.js</code>", body_style), Paragraph("<b>Validation &amp; file bypasses:</b> Missed <code>&lt;img onerror=&gt;</code>, <code>0</code>-byte file size (falsy check), and <code>.exe.pdf</code>.", body_style), Paragraph("Malformed HTML handlers, empty files, or double extensions accepted.", body_style), Paragraph("Added <code>containsUnsafeHtmlOrXss()</code>, strict filename regex, and <code>1B..2MB</code> integer size check.", body_style)],
        [Paragraph("<code>auth.js</code>, <code>server.js</code>", body_style), Paragraph("<b>No login rate limit, wildcard CORS &amp; weak IDs:</b> <code>origin: '*'</code>, <code>Math.random()</code> IDs, unlimited login tries.", body_style), Paragraph("Brute-force attacks, permissive CORS, and ID collisions.", body_style), Paragraph("Added login rate limiter (429), CORS allowlist, CSP headers, and <code>crypto.randomBytes</code> IDs.", body_style)]
    ]
    t_w = Table(weak_rows, colWidths=[95, 155, 125, 181])
    t_w.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5), ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, surface_2])]))
    story.append(t_w)

    # ================= PAGE 2: SECURITY TEST CASES & PART C SYLLABUS MAPPING =================
    story.append(PageBreak())
    story.append(Paragraph("Part B (Tasks 1, 2 &amp; 4) — Security Test Cases &amp; Verification Results", h1_style))

    sec_tests = [
        [Paragraph("<b>ID</b>", th_style), Paragraph("<b>Security Check</b>", th_style), Paragraph("<b>Action / Test Input</b>", th_style), Paragraph("<b>Expected Result</b>", th_style), Paragraph("<b>Actual Observed Result</b>", th_style), Paragraph("<b>Status</b>", th_style)],
        [Paragraph("<b>TC-01</b>", body_style), Paragraph("Unauthenticated Access", body_style), Paragraph("Request <code>/api/auth/me</code>, <code>POST /opportunities</code> without token; visit <code>post-job</code>", body_style), Paragraph("Reject API with 401; redirect UI to Sign In", body_style), Paragraph("401 Unauthorized on API; UI redirected to Login", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-02</b>", body_style), Paragraph("Tampered JWT", body_style), Paragraph("Send forged/modified Bearer JWT to <code>/api/auth/me</code>", body_style), Paragraph("Reject invalid signature with 403 Forbidden", body_style), Paragraph("403 Forbidden (signature failed)", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-03</b>", body_style), Paragraph("Role Restrictions (RBAC)", body_style), Paragraph("Student calls sign/delete/vetting; Officer calls student apply", body_style), Paragraph("All cross-role calls return 403 Forbidden", body_style), Paragraph("All 4 blocked (403); UI displays 403 modal", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-04</b>", body_style), Paragraph("Horizontal IDOR", body_style), Paragraph("Student 1 accesses <code>APP-102</code> / <code>REQ-3093</code>; Student 2 accepts <code>APP-101</code>", body_style), Paragraph("Reject cross-user record ID access (403)", body_style), Paragraph("All 5 IDOR checks blocked (403) + logged", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-05</b>", body_style), Paragraph("Logout Termination", body_style), Paragraph("<code>POST /api/auth/logout</code> then replay same JWT on <code>/api/auth/me</code>", body_style), Paragraph("Revoke JTI; replay fails with 401", body_style), Paragraph("Logout 200; replay rejected 401 Session Revoked", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-06</b>", body_style), Paragraph("Input Bounds &amp; XSS", body_style), Paragraph("Empty fields, stipend 1k, <code>&lt;script&gt;</code> &amp; <code>&lt;img onerror=&gt;</code>", body_style), Paragraph("Reject forms (400); inert search; 0 JS exec", body_style), Paragraph("400 rejected on forms; 0 JS exec in Chrome", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-07</b>", body_style), Paragraph("SQL Injection", body_style), Paragraph("Search <code>' OR '1'='1'; DROP TABLE users;--</code>; Login SQLi", body_style), Paragraph("Safe parameterized query; no data loss", body_style), Paragraph("200 safe search; 3 users intact in SQLite", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-08</b>", body_style), Paragraph("File Upload Security", body_style), Paragraph("<code>payload.exe</code>, <code>resume.exe.pdf</code>, <code>empty.pdf</code> (0B), <code>7.5MB.pdf</code>", body_style), Paragraph("Reject invalid extension, 0B, &gt;2MB (400)", body_style), Paragraph("All 4 rejected client-side &amp; server-side (400)", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-09</b>", body_style), Paragraph("Storage, PII &amp; Rate Limit", body_style), Paragraph("Inspect storage, <code>/login</code> JSON, officer email mask, 10 bad logins", body_style), Paragraph("0 passwords/raw CNIC; masked email; 429 limit", body_style), Paragraph("Verified clean storage, masked PII, 429 triggered", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))]
    ]
    t_st = Table(sec_tests, colWidths=[36, 85, 148, 115, 132, 40])
    t_st.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5), ('LEFTPADDING', (0, 0), (-1, -1), 3.5), ('RIGHTPADDING', (0, 0), (-1, -1), 3.5), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, surface_2])]))
    story.append(t_st)

    story.append(Paragraph("Part C — Updated Submissions of Previous Development Activities &amp; Syllabus Note", h1_style))
    story.append(Paragraph(
        "<b>Syllabus Alignment Note:</b> In our course section, six prior activities were assigned (Activities 1–4, Activity 5: Secure Coding, and Activity 6: Backend Integration; WSES was not assigned in this section). "
        "All 6 prior Markdown reports and PDF deliverables have been updated to accurately reflect the final full-stack application:",
        body_style
    ))
    story.append(Spacer(1, 3))
    part_c_rows = [
        [Paragraph("<b>Activity</b>", th_style), Paragraph("<b>Updated Deliverable Files</b>", th_style), Paragraph("<b>Updates Applied to Match Final Integrated Project</b>", th_style)],
        [Paragraph("Activity 1", body_style), Paragraph("<code>SafeHire_Activity_1_Submission_Report.pdf</code>", mono_style), Paragraph("Added protected routing (<code>user = null</code> default), <code>/api/auth/me</code> restoration, and live <code>AuditDrawer</code>.", body_style)],
        [Paragraph("Activity 2", body_style), Paragraph("<code>SafeHire_Activity_2_Submission_Report.pdf</code>", mono_style), Paragraph("Added 3 bcrypt accounts, server 403 RBAC, on-demand <code>/api/auth/pii</code>, and JTI logout revocation.", body_style)],
        [Paragraph("Activity 3", body_style), Paragraph("<code>SafeHire_Activity_3_Submission_Report.pdf</code>", mono_style), Paragraph("Documented M1 Edit/Revoke (PUT/DELETE) and M2 real <code>ApplicationModal</code> + SQLite integration.", body_style)],
        [Paragraph("Activity 4", body_style), Paragraph("<code>SafeHire_Activity_4_Submission_Report.pdf</code>", mono_style), Paragraph("Updated components, 6x6 matrix, failure analysis &amp; graph to full-stack Express + SQLite architecture.", body_style)],
        [Paragraph("Activity 5 (Sec. Coding)", body_style), Paragraph("<code>SafeHire_Activity_5_Submission_Report.pdf</code>", mono_style), Paragraph("Documented client+server XSS parity, double-ext/0-byte file blocks, and clean credential storage.", body_style)],
        [Paragraph("Activity 6 (Backend)", body_style), Paragraph("<code>SafeHire_Activity_6_Submission_Report.pdf</code>", mono_style), Paragraph("Documented 7 SQLite tables, 16 API endpoints, IDOR guards, rate limit, and 43/43 passing tests.", body_style)]
    ]
    t_c = Table(part_c_rows, colWidths=[85, 200, 271])
    t_c.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5), ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4)]))
    story.append(t_c)

    # ================= PAGE 3 & 4: LIVE SCREENSHOT EVIDENCE =================
    story.append(PageBreak())
    story.append(Paragraph("Live Application &amp; Security Testing Screenshots (Headless Chrome Verification)", h1_style))

    shot_pairs = [
        [
            ("docs/screenshots/01_home_overview.png", "1. Home Overview (Unauthenticated State)"),
            ("docs/screenshots/02_login_password_strength.png", "2. Protected Redirect &amp; Password Strength Checker")
        ],
        [
            ("docs/screenshots/03_student_portal_rbac_403.png", "3. Student Portal &amp; Live Backend 403 RBAC Modal"),
            ("docs/screenshots/04_module2_file_validation_rejected.png", "4. Module 2 Apply Modal Blocking Disallowed .exe File")
        ],
        [
            ("docs/screenshots/05_module2_prompt_injection_blocked.png", "5. Module 2 Prompt-Injection Interception"),
            ("docs/screenshots/06_module1_xss_validation_blocked.png", "6. Module 1 Rejecting &lt;script&gt; &amp; &lt;img onerror&gt; XSS")
        ],
        [
            ("docs/screenshots/07_module1_post_persisted.png", "7. Module 1 Opportunity Persisted (0xVER-7593)"),
            ("docs/screenshots/08_officer_console_signed_and_telemetry.png", "8. Officer Console Signing &amp; Live SQLite Telemetry")
        ]
    ]

    for idx, pair in enumerate(shot_pairs):
        if idx == 2:
            story.append(PageBreak())
            story.append(Paragraph("Live Application &amp; Security Testing Screenshots (Continued)", h1_style))

        row_cells = []
        for img_path, caption in pair:
            if os.path.exists(img_path):
                cell_flow = [
                    Image(img_path, width=262, height=173),
                    Spacer(1, 3),
                    Paragraph(f"<b>{caption}</b>", body_style)
                ]
                row_cells.append(cell_flow)
            else:
                row_cells.append(Paragraph(f"Missing screenshot: {img_path}", body_style))

        t_img = Table([row_cells], colWidths=[278, 278])
        t_img.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('BOX', (0, 0), (0, 0), 0.5, line_color),
            ('BOX', (1, 0), (1, 0), 0.5, line_color),
            ('BACKGROUND', (0, 0), (-1, -1), surface_2),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 6),
            ('RIGHTPADDING', (0, 0), (-1, -1), 6)
        ]))
        story.append(t_img)
        story.append(Spacer(1, 8))

    story.append(Paragraph("Individual Member Contributions Sign-off", h1_style))
    sig_table = Table([[
        Paragraph("<b>Muhammad Umar Afzaal (23F-3106)</b><br/>Module 1 CRUD (Create/Update/Delete), Protected Routes, Auth/JWT/JTI Revocation, Login Rate Limiter, Anti-XSS Parity.", body_style),
        Paragraph("<b>Musa Rehan (23F-3093)</b><br/>Module 2 Catalog-to-ApplicationModal Integration, Contact-Unlock Persistence, Verification Queue/IDOR Guards, Strict File Validation, Live Telemetry.", body_style)
    ]], colWidths=[278, 278])
    sig_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 6), ('RIGHTPADDING', (0, 0), (-1, -1), 6)]))
    story.append(sig_table)

    doc.build(story)
    print(f"Successfully generated {output_filename}")

if __name__ == '__main__':
    create_activity_8_pdf()
