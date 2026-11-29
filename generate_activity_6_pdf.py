import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_6_pdf(output_filename="SafeHire_Activity_6_Submission_Report.pdf"):
    doc = SimpleDocTemplate(output_filename, pagesize=letter, leftMargin=30, rightMargin=30, topMargin=26, bottomMargin=26)
    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")
    emerald = colors.HexColor("#1F7A63")

    title_style = ParagraphStyle('DocTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=13, leading=16, textColor=pine)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Helvetica', fontSize=8, leading=11, textColor=ink_muted)
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9, leading=12, textColor=pine, spaceBefore=6, spaceAfter=2)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.2, leading=9.5, textColor=ink)
    th_style = ParagraphStyle('TableHeader', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.2, leading=9.5, textColor=colors.white)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=7.0, leading=9.2, textColor=ink)
    mono_style = ParagraphStyle('MonoCode', parent=styles['Normal'], fontName='Courier', fontSize=6.5, leading=8.5, textColor=colors.HexColor("#0F3A33"))

    story = []
    story.append(Paragraph("Secure Software Development (SSD) — Activity 6 (Updated Final Release)", title_style))
    story.append(Paragraph("Official Submission Report: Backend, SQLite, JWT, RBAC &amp; Technical Docs (Maps to Syllabus Item 7 in Activity 8 Part C)", subtitle_style))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=1, spaceAfter=4))

    meta_data = [
        [Paragraph("<b>Project:</b> SafeHire Recruitment Portal", body_style), Paragraph("<b>Database:</b> SQLite3 (7 tables + SQL backup)", body_style), Paragraph("<b>Auth:</b> Bcrypt + HS256 JWT + JTI Revocation", body_style)],
        [Paragraph("<b>Module 1 Lead:</b> Muhammad Umar Afzaal (23F-3106)", body_style), Paragraph("<b>Module 2 Lead:</b> Musa Rehan (23F-3093)", body_style), Paragraph("<b>Test Suite:</b> 43 PASSED, 0 FAILED (npm test)", mono_style)]
    ]
    t_meta = Table(meta_data, colWidths=[180, 180, 192])
    t_meta.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,-1), surface_2), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3), ('LEFTPADDING', (0,0), (-1,-1), 5), ('RIGHTPADDING', (0,0), (-1,-1), 5)]))
    story.append(t_meta)
    story.append(Spacer(1, 5))

    story.append(Paragraph("1. Backend Architecture, Database &amp; Modules Summary", h1_style))
    tasks_table_data = [
        [Paragraph("<b>Layer / Module</b>", th_style), Paragraph("<b>Routes / Files</b>", th_style), Paragraph("<b>Implemented Functionality &amp; Security Controls</b>", th_style), Paragraph("<b>Lead</b>", th_style)],
        [Paragraph("<b>Database &amp; Backup</b>", body_style), Paragraph("<code>schema.sql</code>, <code>seed.js</code>, <code>safehire.db</code>, <code>safehire_backup.sql</code>", body_style), Paragraph("7 tables (<code>users</code>, <code>opportunities</code>, <code>applications</code>, <code>verifications</code>, <code>company_vetting</code>, <code>audit_logs</code>, <code>revoked_tokens</code>) with foreign keys, constraints, and full SQL dump backup.", body_style), Paragraph("Umar &amp; Musa", body_style)],
        [Paragraph("<b>Auth, JWT &amp; Rate Limit</b>", body_style), Paragraph("<code>routes/auth.js</code>, <code>middleware/auth.js</code>", body_style), Paragraph("Salted bcrypt (10 rounds); HS256 JWT with unique <code>jti</code>; sliding-window brute-force rate limiter (429); server-side logout revocation (<code>POST /api/auth/logout</code>); owner-only <code>/api/auth/pii</code>.", body_style), Paragraph("Umar Afzaal<br/>(23F-3106)", body_style)],
        [Paragraph("<b>Module 1: Opportunities</b>", body_style), Paragraph("<code>routes/opportunities.js</code>", body_style), Paragraph("Full CRUD: <code>GET</code> (filtered search), <code>POST</code> (validated + SHA-256 digest), <code>PUT</code> (update + re-sign), <code>DELETE</code> (Placement Officer RBAC). Anti-XSS validation on all fields.", body_style), Paragraph("Umar Afzaal<br/>(23F-3106)", body_style)],
        [Paragraph("<b>Module 2: Apps &amp; Verif.</b>", body_style), Paragraph("<code>applications.js</code>, <code>verifications.js</code>, <code>companies.js</code>, <code>auditLogs.js</code>", body_style), Paragraph("Application CRUD (<code>POST</code>, <code>GET</code>, <code>PATCH /offer</code>, <code>PATCH /accept</code>, <code>DELETE</code>); strict file validation; prompt-injection scanner; horizontal IDOR guards (403); HMAC transcript signing; persisted company vetting &amp; audit logs.", body_style), Paragraph("Musa Rehan<br/>(23F-3093)", body_style)]
    ]
    t_tasks = Table(tasks_table_data, colWidths=[85, 115, 272, 80])
    t_tasks.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,0), pine), ('TEXTCOLOR', (0,0), (-1,0), colors.white), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3), ('LEFTPADDING', (0,0), (-1,-1), 4), ('RIGHTPADDING', (0,0), (-1,-1), 4), ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2])]))
    story.append(t_tasks)
    story.append(Spacer(1, 6))

    story.append(Paragraph("2. Automated Backend Security &amp; Integration Test Results (43/43 Passed)", h1_style))
    test_data = [
        [Paragraph("<b>Group</b>", th_style), Paragraph("<b>Verification Scope</b>", th_style), Paragraph("<b>Key Assertions Passed</b>", th_style), Paragraph("<b>Result</b>", th_style)],
        [Paragraph("<b>G1</b>", body_style), Paragraph("DB &amp; Bcrypt Storage", body_style), Paragraph("3 accounts hashed with bcrypt ($2a$10...); zero plaintext passwords in SQLite.", body_style), Paragraph("<b>4/4 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G2</b>", body_style), Paragraph("Auth &amp; JWT Rejection", body_style), Paragraph("Unauthenticated requests return 401; tampered JWT returns 403; login omits raw CNIC &amp; password.", body_style), Paragraph("<b>9/9 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G3</b>", body_style), Paragraph("RBAC Separation", body_style), Paragraph("Students blocked (403) from signing, deleting jobs, vetting companies; Officer blocked (403) from student apply.", body_style), Paragraph("<b>4/4 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G4</b>", body_style), Paragraph("IDOR Prevention", body_style), Paragraph("Cross-student application read/accept/delete &amp; verification access rejected with 403 Forbidden.", body_style), Paragraph("<b>5/5 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G5</b>", body_style), Paragraph("Module 1 Full CRUD", body_style), Paragraph("POST creates 0xVER- digest; PUT updates &amp; re-signs; DELETE revokes opportunity.", body_style), Paragraph("<b>3/3 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G6</b>", body_style), Paragraph("Module 2 &amp; File Security", body_style), Paragraph("XSS, prompt injection, .exe, .exe.pdf, 0-byte, &gt;2MB blocked (400); valid apply, offer, accept, withdraw, sign &amp; company vetting succeed.", body_style), Paragraph("<b>13/13 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G7</b>", body_style), Paragraph("SQLi, Error Mask, Rate Limit", body_style), Paragraph("SQLi search neutralized; malformed JSON sanitized (400); brute-force logins rate-limited (429).", body_style), Paragraph("<b>3/3 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>G8</b>", body_style), Paragraph("Logout Token Revocation", body_style), Paragraph("POST /api/auth/logout blacklists JTI; replaying revoked JWT returns 401 Unauthorized.", body_style), Paragraph("<b>2/2 PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))]
    ]
    t_test = Table(test_data, colWidths=[35, 115, 342, 60])
    t_test.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,0), pine), ('TEXTCOLOR', (0,0), (-1,0), colors.white), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 2.5), ('BOTTOMPADDING', (0,0), (-1,-1), 2.5), ('LEFTPADDING', (0,0), (-1,-1), 4), ('RIGHTPADDING', (0,0), (-1,-1), 4), ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2])]))
    story.append(t_test)
    story.append(Spacer(1, 8))
    story.append(Paragraph("<b>Total Automated Verification (<code>server/test_backend.js</code>):</b> 43 PASSED, 0 FAILED (100% Pass Rate).", body_style))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Updated Activity 6 Report</font>", body_style))

    doc.build(story)
    print(f"Successfully generated {output_filename}")

if __name__ == '__main__':
    create_activity_6_pdf()
