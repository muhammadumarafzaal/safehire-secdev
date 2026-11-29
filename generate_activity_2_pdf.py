import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_2_pdf(output_filename="SafeHire_Activity_2_Submission_Report.pdf"):
    doc = SimpleDocTemplate(output_filename, pagesize=letter, leftMargin=32, rightMargin=32, topMargin=28, bottomMargin=28)
    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")

    title_style = ParagraphStyle('DocTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=14, leading=17, textColor=pine)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Helvetica', fontSize=8, leading=11, textColor=ink_muted)
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9.5, leading=12.5, textColor=pine, spaceBefore=6, spaceAfter=3)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=8, leading=11, textColor=ink)
    th_style = ParagraphStyle('TableHeader', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=8, leading=11, textColor=colors.white)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=7.5, leading=10.5, textColor=ink)

    story = []
    header_table = Table([[
        Paragraph("<b>Development Activity 2 — Updated Role-Based Prototype</b>", title_style),
        Paragraph("<b>FAST-NUCES, Lahore</b><br/>Secure Software Development (SSD)<br/>Final Integrated Edition", subtitle_style)
    ]], colWidths=[380, 168])
    header_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT')]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=3, spaceAfter=6))

    story.append(Paragraph("Project Submission Details", h1_style))
    info_data = [
        [Paragraph("<b>Project Name:</b>", label_style), Paragraph("<b>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal</b>", body_style)],
        [Paragraph("<b>Group Members:</b>", label_style), Paragraph("1. <b>Muhammad Umar Afzaal</b> (23F-3106) &nbsp;&bull;&nbsp; 2. <b>Musa Rehan</b> (23F-3093)", body_style)],
        [Paragraph("<b>Endpoints &amp; DB:</b>", label_style), Paragraph("React + Express.js + SQLite3 (<code>server/safehire.db</code>) &nbsp;|&nbsp; JWT + JTI Blacklist + RBAC", body_style)]
    ]
    t_info = Table(info_data, colWidths=[110, 438])
    t_info.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_info)

    story.append(Paragraph("Parts 1–3 — Roles &amp; Bcrypt-Seeded User Accounts", h1_style))
    p1_data = [
        [Paragraph("<b>Role / Account</b>", th_style), Paragraph("<b>Identifier &amp; Email</b>", th_style), Paragraph("<b>Updated Role Capabilities &amp; Persistence</b>", th_style)],
        [Paragraph("<b>Role 1A: Student</b><br/>Muhammad Umar Afzaal", body_style), Paragraph("<code>23F-3106</code><br/><code>m.umar@nu.edu.pk</code>", body_style), Paragraph("Views own verification status, submits/withdraws applications (<code>POST/DELETE /api/applications</code>), accepts interview offers (<code>PATCH /accept</code>), reveals own PII via <code>GET /api/auth/pii</code>.", body_style)],
        [Paragraph("<b>Role 1B: Student</b><br/>Musa Rehan", body_style), Paragraph("<code>23F-3093</code><br/><code>m.musa@nu.edu.pk</code>", body_style), Paragraph("Independent second student account used to verify horizontal IDOR isolation on applications (<code>APP-102</code>) and verification queue records (<code>REQ-3093</code>).", body_style)],
        [Paragraph("<b>Role 2: Officer</b><br/>Dr. Tariq Mahmood", body_style), Paragraph("<code>PO-FAST-092</code><br/><code>placement.officer@nu.edu.pk</code>", body_style), Paragraph("Signs pending transcripts (<code>POST /api/verifications/:id/sign</code>), extends interview offers, edits/revokes opportunities, vets companies in SQLite, inspects full audit ledger.", body_style)]
    ]
    t_p1 = Table(p1_data, colWidths=[115, 130, 303])
    t_p1.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_p1)

    story.append(Paragraph("Parts 4–6 — Role-Segregated Dashboards &amp; Server-Enforced RBAC", h1_style))
    p5_data = [
        [Paragraph("<b>Student Portal</b> (<code>StudentDashboard.jsx</code>)", label_style), Paragraph("<b>Placement Officer Console</b> (<code>OfficerDashboard.jsx</code>)", label_style)],
        [
            Paragraph("&bull; Loads live applications from <code>GET /api/applications</code> and own verification record.<br/>&bull; Persisted 4-step Contact-Unlock Stepper (<code>PATCH /api/applications/:id/accept</code>).<br/>&bull; On-demand owner PII fetch via <code>GET /api/auth/pii</code> (raw CNIC omitted from login JSON).<br/>&bull; Real RBAC Boundary Test calls <code>POST /api/verifications/REQ-3093/sign</code> and displays HTTP 403 modal.", body_style),
            Paragraph("&bull; Loads live verification queue from <code>GET /api/verifications</code> and signs via HMAC-SHA256.<br/>&bull; Requisition Governance table revokes/deletes listings via <code>DELETE /api/opportunities/:id</code>.<br/>&bull; Candidate Applications table extends offers while student email remains masked.<br/>&bull; Corporate Vetting persists partner approvals via <code>PATCH /api/companies/:id/status</code>.", body_style)
        ]
    ]
    t_p5 = Table(p5_data, colWidths=[274, 274])
    t_p5.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_p5)

    story.append(PageBreak())
    story.append(Paragraph("Parts 7–11 — Role Boundaries, Data Minimization, Logout &amp; Verification", h1_style))
    sec_rows = [
        [Paragraph("<b>Control</b>", th_style), Paragraph("<b>Final Full-Stack Implementation</b>", th_style), Paragraph("<b>Verified Status</b>", th_style)],
        [Paragraph("<b>Protected Operations (RBAC)</b>", body_style), Paragraph("Server middleware <code>requireRole('placement_officer')</code> blocks students from signing transcripts, deleting listings, or vetting companies with HTTP <code>403 Forbidden</code> and logs <code>AUTHZ_POLICY_REJECTION</code>.", body_style), Paragraph("<font color='#1F7A63'><b>PASS (403)</b></font>", body_style)],
        [Paragraph("<b>Officer Apply Restriction</b>", body_style), Paragraph("<code>POST /api/applications</code> restricts submissions to <code>student</code> role; UI renders 403 modal if an officer attempts to apply.", body_style), Paragraph("<font color='#1F7A63'><b>PASS (403)</b></font>", body_style)],
        [Paragraph("<b>Data Minimization</b>", body_style), Paragraph("Passwords excluded from <code>demoUsers.js</code>; raw CNIC excluded from login/me JSON; officer view masks student email (<code>m.•••••@nu.edu.pk</code>) until <code>contact_revealed = 1</code>.", body_style), Paragraph("<font color='#1F7A63'><b>PASS</b></font>", body_style)],
        [Paragraph("<b>Session Revocation (Logout)</b>", body_style), Paragraph("Logout invokes <code>POST /api/auth/logout</code>, inserts JWT <code>jti</code> into <code>revoked_tokens</code>, clears <code>sessionStorage</code>, and rejects replayed tokens with <code>401 Unauthorized</code>.", body_style), Paragraph("<font color='#1F7A63'><b>PASS (401)</b></font>", body_style)]
    ]
    t_sec = Table(sec_rows, colWidths=[125, 343, 80])
    t_sec.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_sec)
    story.append(Spacer(1, 12))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Updated Activity 2 Report</font>", body_style))

    doc.build(story)
    print(f"Successfully generated {output_filename}")

if __name__ == '__main__':
    create_activity_2_pdf()
