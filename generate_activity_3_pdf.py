import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_3_pdf(output_filename="SafeHire_Activity_3_Submission_Report.pdf"):
    doc = SimpleDocTemplate(output_filename, pagesize=letter, leftMargin=30, rightMargin=30, topMargin=26, bottomMargin=26)
    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")

    title_style = ParagraphStyle('DocTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=13, leading=16, textColor=pine)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Helvetica', fontSize=8, leading=11, textColor=ink_muted)
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9.5, leading=12.5, textColor=pine, spaceBefore=6, spaceAfter=3)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.8, leading=10.5, textColor=ink)
    th_style = ParagraphStyle('TableHeader', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.8, leading=10.5, textColor=colors.white)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=7.4, leading=10.2, textColor=ink)

    story = []
    header_table = Table([[
        Paragraph("<b>Development Activity 3 — Updated Individual Modules &amp; Integration</b>", title_style),
        Paragraph("<b>FAST-NUCES, Lahore</b><br/>Secure Software Development (SSD)<br/>Final Integrated Edition", subtitle_style)
    ]], colWidths=[385, 167])
    header_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT')]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=3, spaceAfter=5))

    story.append(Paragraph("Module Ownership &amp; Final Architecture", h1_style))
    info_data = [
        [Paragraph("<b>Module 1 (Member 1):</b>", label_style), Paragraph("<b>Muhammad Umar Afzaal (23F-3106)</b> — Opportunity Posting, Editing &amp; Requisition Governance (<code>PostOpportunityModule.jsx</code>, <code>server/routes/opportunities.js</code>).", body_style)],
        [Paragraph("<b>Module 2 (Member 2):</b>", label_style), Paragraph("<b>Musa Rehan (23F-3093)</b> — Verified Catalog Explorer, Candidate Applications &amp; Academic Verification (<code>BrowseOpportunitiesModule.jsx</code>, <code>ApplicationModal.jsx</code>, <code>applications.js</code>, <code>verifications.js</code>).", body_style)]
    ]
    t_info = Table(info_data, colWidths=[115, 437])
    t_info.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_info)

    story.append(Paragraph("Part 1 &amp; 2 — Module 1 Final Implementation (Muhammad Umar Afzaal)", h1_style))
    m1_data = [
        [Paragraph("<b>Create (POST):</b>", label_style), Paragraph("Authenticated form creates SQLite record with Fair-Stipend SLA (PKR 30k–500k), CGPA range (2.00–4.00), anti-XSS validation, and SHA-256 verification digest (<code>0xVER-...</code>).", body_style)],
        [Paragraph("<b>Update (PUT):</b>", label_style), Paragraph("Added <code>PUT /api/opportunities/:id</code> and inline Edit workflow in <code>PostOpportunityModule.jsx</code> for Placement Officers and creators, refreshing audit digests upon edit.", body_style)],
        [Paragraph("<b>Delete (DELETE):</b>", label_style), Paragraph("Exposed officer-restricted Revoke Listing buttons in Module 1 and Officer Console backed by <code>DELETE /api/opportunities/:id</code> (403 Forbidden for students).", body_style)],
        [Paragraph("<b>Security Hardening:</b>", label_style), Paragraph("Protected <code>post-job</code> route for unauthenticated users; fixed error handling so HTTP 400/401/403 rejections never fall back to fake success.", body_style)]
    ]
    t_m1 = Table(m1_data, colWidths=[110, 442])
    t_m1.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_m1)

    story.append(Paragraph("Part 3 &amp; 4 — Module 2 Final Implementation (Musa Rehan)", h1_style))
    m2_data = [
        [Paragraph("<b>Catalog &amp; Apply Integration:</b>", label_style), Paragraph("Wired <i>Apply Safely</i> and <i>Inspect Proof</i> modal buttons directly to <code>ApplicationModal.jsx</code> and <code>POST /api/applications</code>; displays <i>Applied</i> badge for existing submissions.", body_style)],
        [Paragraph("<b>Application Lifecycle:</b>", label_style), Paragraph("Students view live submissions and withdraw (<code>DELETE /api/applications/:id</code>); officers extend offers (<code>PATCH /offer</code>); students unlock contact via <code>PATCH /accept</code>.", body_style)],
        [Paragraph("<b>Verification &amp; IDOR Guards:</b>", label_style), Paragraph("Officer Console loads live queue via <code>GET /api/verifications</code> and signs via HMAC-SHA256. Students are isolated strictly to own records (403 on peer IDs).", body_style)],
        [Paragraph("<b>File &amp; Prompt Guards:</b>", label_style), Paragraph("Enforces single-extension <code>.pdf</code>/<code>.docx</code>, blocks double extensions (<code>.exe.pdf</code>), zero-byte files, path traversal, &gt;2MB files, HTML/XSS, and prompt injections.", body_style)]
    ]
    t_m2 = Table(m2_data, colWidths=[125, 427])
    t_m2.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_m2)

    story.append(Paragraph("Part 5 — Integrated Cross-Module Test Matrix", h1_style))
    test_data = [
        [Paragraph("<b>Test Case</b>", th_style), Paragraph("<b>Scope</b>", th_style), Paragraph("<b>Expected &amp; Observed Outcome</b>", th_style), Paragraph("<b>Status</b>", th_style)],
        [Paragraph("Create &amp; Edit Opportunity", body_style), Paragraph("Module 1", body_style), Paragraph("POST creates <code>0xVER-...</code> record in SQLite; PUT updates stipend and re-signs.", body_style), Paragraph("<font color='#1F7A63'><b>PASS</b></font>", label_style)],
        [Paragraph("Revoke Opportunity (RBAC)", body_style), Paragraph("Module 1", body_style), Paragraph("Officer DELETE succeeds (200); Student DELETE blocked with 403 Forbidden.", body_style), Paragraph("<font color='#1F7A63'><b>PASS</b></font>", label_style)],
        [Paragraph("Apply from Browse Catalog", body_style), Paragraph("Module 2", body_style), Paragraph("Opens <code>ApplicationModal</code>, validates PDF/DOCX, persists to SQLite, updates Student Portal.", body_style), Paragraph("<font color='#1F7A63'><b>PASS</b></font>", label_style)],
        [Paragraph("Cross-Module Sync + Withdrawal", body_style), Paragraph("Integrated", body_style), Paragraph("M1 posting appears in M2; student applies and withdraws; audit ledger updates live.", body_style), Paragraph("<font color='#1F7A63'><b>PASS</b></font>", label_style)]
    ]
    t_test = Table(test_data, colWidths=[125, 65, 312, 50])
    t_test.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_test)
    story.append(Spacer(1, 10))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Updated Activity 3 Report</font>", body_style))

    doc.build(story)
    print(f"Generated {output_filename} successfully.")

if __name__ == '__main__':
    create_activity_3_pdf()
