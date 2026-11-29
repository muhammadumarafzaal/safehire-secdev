import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_submission_pdf(output_filename="SafeHire_Activity_1_Submission_Report.pdf"):
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")

    title_style = ParagraphStyle('DocTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=16, leading=20, textColor=pine)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Helvetica', fontSize=9, leading=13, textColor=ink_muted)
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=pine, spaceBefore=9, spaceAfter=4)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=8.5, leading=12, textColor=ink)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=8.2, leading=12, textColor=ink)

    story = []

    header_data = [[
        Paragraph("<b>Development Activity 1 — Updated Frontend Prototype &amp; Navigation</b>", title_style),
        Paragraph("<b>FAST-NUCES, Lahore</b><br/>Secure Software Development<br/>Final Integrated Edition", subtitle_style)
    ]]
    header_table = Table(header_data, colWidths=[380, 160])
    header_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT')]))
    story.append(header_table)
    story.append(Spacer(1, 5))
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=3, spaceAfter=8))

    story.append(Paragraph("1. Project Information", h1_style))
    sec1_data = [
        [Paragraph("<b>Project Name:</b>", label_style), Paragraph("<b>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal</b>", body_style)],
        [Paragraph("<b>Group Members:</b>", label_style), Paragraph("1. <b>Muhammad Umar Afzaal</b> (Roll No: <b>23F-3106</b>)<br/>2. <b>Musa Rehan</b> (Roll No: <b>23F-3093</b>)", body_style)],
        [Paragraph("<b>Institution / Class:</b>", label_style), Paragraph("National University of Computer &amp; Emerging Sciences (FAST-NUCES) — SSD Fall 2026", body_style)],
        [Paragraph("<b>Primary User Role:</b>", label_style), Paragraph("<b>Student Job Seeker</b> — Protected against resume fabrication, contact scraping, and prompt injection via verified badges and persisted mutual-consent disclosure.", body_style)]
    ]
    t1 = Table(sec1_data, colWidths=[130, 410])
    t1.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7)]))
    story.append(t1)

    story.append(Paragraph("2. Live Website &amp; Full-Stack Environment", h1_style))
    sec2_data = [
        [Paragraph("<b>Public URL:</b>", label_style), Paragraph("<font color='#1F7A63'><b>https://safehire-secdev.vercel.app/</b></font> &nbsp;|&nbsp; Local: <b>http://localhost:3000/</b> + API <b>:5000</b>", body_style)],
        [Paragraph("<b>GitHub Repository:</b>", label_style), Paragraph("<b>https://github.com/muhammadumarafzaal/safehire-secdev</b>", body_style)],
        [Paragraph("<b>Technology Stack:</b>", label_style), Paragraph("React 18, Vite, Lucide Icons, Editorial Design Tokens (<code>tokens.css</code>), Express.js REST API, SQLite3 (<code>safehire.db</code>).", body_style)]
    ]
    t2 = Table(sec2_data, colWidths=[130, 410])
    t2.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7)]))
    story.append(t2)

    story.append(Paragraph("3. Updated Pages &amp; Protected Navigation Architecture", h1_style))
    sec3_data = [
        [Paragraph("<b>1. Home / Overview:</b><br/><font color='#5B6B66'>src/pages/HomePage.jsx</font>", label_style), Paragraph("Presents SafeHire's verified recruitment mission, security controls (RBAC, Data Minimization, Input Defense), 4-stage disclosure lifecycle, and direct module launch cards.", body_style)],
        [Paragraph("<b>2. Secure Login:</b><br/><font color='#5B6B66'>src/pages/LoginPage.jsx</font>", label_style), Paragraph("Authenticates Student (Umar, Musa) and Placement Officer accounts against Express + bcrypt + JWT. Integrates <code>password_strength_helper.js</code> and clears passwords immediately upon sign-in.", body_style)],
        [Paragraph("<b>3. Role Dashboards:</b><br/><font color='#5B6B66'>DashboardPage.jsx</font>", label_style), Paragraph("Protected route (<code>user = null</code> default; verifies JWT via <code>/api/auth/me</code>). Routes students to live applications, persisted Contact-Unlock Stepper, and PII toggle; routes officers to signing, vetting, and audit telemetry.", body_style)],
        [Paragraph("<b>4. Modules 1 &amp; 2:</b><br/><font color='#5B6B66'>Post &amp; Browse Pages</font>", label_style), Paragraph("Module 1 (<code>PostOpportunityModule.jsx</code>) provides protected Create/Edit/Revoke requisition workflows; Module 2 (<code>BrowseOpportunitiesModule.jsx</code>) connects catalog cards directly to <code>ApplicationModal.jsx</code> and SQLite.", body_style)]
    ]
    t3 = Table(sec3_data, colWidths=[145, 395])
    t3.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7)]))
    story.append(t3)

    story.append(PageBreak())

    story.append(Paragraph("4. Key Interactions &amp; Final Security Updates", h1_style))
    sec4_data = [
        [Paragraph("<b>1. Dynamic Search &amp; Filters:</b>", label_style), Paragraph("Real-time multi-facet search across role titles, companies, tags, work modes, and Fair-Stipend SLAs with query sanitization.", body_style)],
        [Paragraph("<b>2. Persisted Contact Stepper:</b>", label_style), Paragraph("4-step mutual-consent lifecycle backed by SQLite (<code>PATCH /api/applications/:id/accept</code>). Contact remains masked until candidate acceptance.", body_style)],
        [Paragraph("<b>3. Fail-Safe Route Guarding:</b>", label_style), Paragraph("Unauthenticated visits to <code>dashboard</code> or <code>post-job</code> automatically redirect to Sign In instead of defaulting to a demo student without a JWT.", body_style)],
        [Paragraph("<b>4. Password Strength &amp; Logout:</b>", label_style), Paragraph("Live <code>checkPasswordStrength()</code> feedback bar; Logout calls <code>POST /api/auth/logout</code> to revoke JWT JTI server-side and purges <code>sessionStorage</code>.", body_style)],
        [Paragraph("<b>5. Live Audit Drawer:</b>", label_style), Paragraph("Displays institutional SHA-256 verification proof alongside live SQLite <code>audit_logs</code> entries scoped by user role.", body_style)]
    ]
    t4 = Table(sec4_data, colWidths=[165, 375])
    t4.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7)]))
    story.append(t4)
    story.append(Spacer(1, 10))

    story.append(Paragraph("5. Testing &amp; Final Verification Summary", h1_style))
    sec5_data = [
        [Paragraph("<b>Initial Gap Resolved:</b>", label_style), Paragraph("Early Activity 1 prototype relied on static mock data, auto-logged in without a JWT token, and left <code>post-job</code> unguarded when logged out.", body_style)],
        [Paragraph("<b>Final Verification:</b>", label_style), Paragraph("Application now begins unauthenticated (<code>user = null</code>), restores valid JWT sessions via <code>/api/auth/me</code>, enforces protected route redirects, and passes live Chrome E2E verification across all 5 views with zero runtime errors.", body_style)]
    ]
    t5 = Table(sec5_data, colWidths=[130, 410])
    t5.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7)]))
    story.append(t5)
    story.append(Spacer(1, 14))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Final Activity 8 Submission Package</font>", body_style))

    doc.build(story)
    print(f"PDF successfully generated: {output_filename}")

if __name__ == "__main__":
    create_submission_pdf()
