import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_4_pdf(output_filename="SafeHire_Activity_4_Submission_Report.pdf"):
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
    h1_style = ParagraphStyle('SectionH1', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9.2, leading=12, textColor=pine, spaceBefore=6, spaceAfter=3)
    label_style = ParagraphStyle('FieldLabel', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.6, leading=10, textColor=ink)
    th_style = ParagraphStyle('TableHeader', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=7.6, leading=10, textColor=colors.white)
    body_style = ParagraphStyle('BodyDark', parent=styles['Normal'], fontName='Helvetica', fontSize=7.2, leading=9.8, textColor=ink)

    story = []
    header_table = Table([[
        Paragraph("<b>Development Activity 4 — Updated Service Dependency Matrix &amp; Failure Analysis</b>", title_style),
        Paragraph("<b>FAST-NUCES, Lahore</b><br/>Secure Software Development (SSD)<br/>Final Full-Stack Edition", subtitle_style)
    ]], colWidths=[390, 162])
    header_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT')]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=3, spaceAfter=5))

    story.append(Paragraph("Part 1 — Updated Full-Stack System Components", h1_style))
    comp_rows = [
        [Paragraph("<b>Symbol</b>", th_style), Paragraph("<b>Component Name</b>", th_style), Paragraph("<b>Main Full-Stack Responsibility</b>", th_style)],
        [Paragraph("<b>C1</b>", body_style), Paragraph("<b>Auth, JWT &amp; RBAC Service</b>", body_style), Paragraph("Login rate limiting, bcrypt hash verification, HS256 JWT + JTI issuance, logout revocation, owner-only PII, and RBAC middleware.", body_style)],
        [Paragraph("<b>C2</b>", body_style), Paragraph("<b>SQLite DB &amp; Shared Security Utils</b>", body_style), Paragraph("7 relational SQLite tables (<code>safehire.db</code>), SQL backup recovery, HTML/XSS validators, and audit logging helpers.", body_style)],
        [Paragraph("<b>C3</b>", body_style), Paragraph("<b>Module 1: Opportunities API &amp; UI</b>", body_style), Paragraph("Create, Read, Update (PUT), and Officer-only Revoke (DELETE) requisitions with SHA-256 verification digests.", body_style)],
        [Paragraph("<b>C4</b>", body_style), Paragraph("<b>Module 2: Catalog, Apps &amp; Verif.</b>", body_style), Paragraph("Search explorer, ApplicationModal, file &amp; prompt-injection checks, IDOR guards, HMAC transcript signing, and contact unlock.", body_style)],
        [Paragraph("<b>C5</b>", body_style), Paragraph("<b>App Orchestrator &amp; API Client</b>", body_style), Paragraph("<code>App.jsx</code> &amp; <code>api.js</code> managing protected routes, JWT session verification, and fail-closed error classification.", body_style)],
        [Paragraph("<b>C6</b>", body_style), Paragraph("<b>Dashboards, Navbar &amp; Audit UI</b>", body_style), Paragraph("Role-segregated Student/Officer dashboards, AccessDeniedModal, AuditDrawer, and Toast notification stack.", body_style)]
    ]
    t_comp = Table(comp_rows, colWidths=[40, 145, 367])
    t_comp.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4)]))
    story.append(t_comp)

    story.append(Paragraph("Part 2 &amp; 3 — Updated 6x6 Service Dependency Matrix", h1_style))
    def mc(val, diag=False):
        if diag:
            return Paragraph("<font color='#5B6B66'><b>0</b></font>", body_style)
        return Paragraph("<font color='#1F7A63'><b>1</b></font>" if val == 1 else "0", body_style)

    m_rows = [
        [Paragraph("<b>Row / Col</b>", th_style), Paragraph("<b>C1</b>", th_style), Paragraph("<b>C2</b>", th_style), Paragraph("<b>C3</b>", th_style), Paragraph("<b>C4</b>", th_style), Paragraph("<b>C5</b>", th_style), Paragraph("<b>C6</b>", th_style)],
        [Paragraph("<b>C1</b>", th_style), mc(0, True), mc(1), mc(0), mc(0), mc(0), mc(0)],
        [Paragraph("<b>C2</b>", th_style), mc(0), mc(0, True), mc(0), mc(0), mc(0), mc(0)],
        [Paragraph("<b>C3</b>", th_style), mc(1), mc(1), mc(0, True), mc(0), mc(1), mc(0)],
        [Paragraph("<b>C4</b>", th_style), mc(1), mc(1), mc(0), mc(0, True), mc(1), mc(0)],
        [Paragraph("<b>C5</b>", th_style), mc(1), mc(1), mc(0), mc(0), mc(0, True), mc(1)],
        [Paragraph("<b>C6</b>", th_style), mc(0), mc(1), mc(0), mc(1), mc(1), mc(0, True)]
    ]
    t_mat = Table(m_rows, colWidths=[82, 78, 78, 78, 78, 78, 80])
    t_mat.setStyle(TableStyle([('ALIGN', (1, 0), (-1, -1), 'CENTER'), ('BACKGROUND', (0, 0), (-1, 0), pine), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('BACKGROUND', (0, 1), (0, -1), pine), ('TEXTCOLOR', (0, 1), (0, -1), colors.white), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)]))
    story.append(t_mat)
    story.append(Paragraph("<b>Analysis:</b> <b>C2 (SQLite DB &amp; Shared Security Utils)</b> has <b>5 inbound dependencies</b> and <b>0 outbound dependencies</b>, making it the single most critical system foundation. <b>C1</b> and <b>C5</b> each have 3 inbound dependencies.", body_style))

    story.append(PageBreak())
    story.append(Paragraph("Parts 4–6 — Failure Analysis &amp; Implemented Mitigation Strategy", h1_style))
    f_rows = [
        [Paragraph("<b>Failure Scenario 1 (Critical): C2 — SQLite DB &amp; Validation Engine</b>", label_style), Paragraph("Direct dependents: C1, C3, C4, C5, C6 (all 5). Disrupts login, persistent CRUD, audit logging, and transcript signing. <b>Mitigation:</b> Automated SQL backup (<code>server/safehire_backup.sql</code>), deterministic re-seed script (<code>npm run server:seed</code>), and sanitized 500 error masking without schema leaks.", body_style)],
        [Paragraph("<b>Failure Scenario 2: C1 — Auth, JWT &amp; RBAC Service</b>", label_style), Paragraph("Direct dependents: C3, C4, C5 (and transitively C6). Disrupts protected writes, signing, and session restoration while public read-only catalog (<code>GET /api/opportunities</code>) remains safely accessible. <b>Mitigation:</b> Fail-closed error handling in <code>api.js</code> prevents HTTP 401/403 from falling back to mock success.", body_style)]
    ]
    t_f = Table(f_rows, colWidths=[165, 387])
    t_f.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BACKGROUND', (0, 0), (-1, -1), surface_2), ('GRID', (0, 0), (-1, -1), 0.5, line_color), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5)]))
    story.append(t_f)

    story.append(Paragraph("Part 7 — Updated Full-Stack Dependency Graph", h1_style))
    graph_text = (
        "<font face='Courier' size='6.8' color='#0B2B27'>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+---------------------------------------------+<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp; C2: SQLite DB &amp; Shared Security Utils (0)  |<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+----+--------+--------+--------+--------+----+<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;v&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;v&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;v&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;v&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;v<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+----------+&nbsp; +------+&nbsp; +------+&nbsp; +------+&nbsp; +----------+<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp; C1 Auth |&lt;-|C3 M1 |&nbsp; |C4 M2 |&nbsp; |C5 App|&lt;-| C6 UI    |<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp; &amp; RBAC  |&lt;-+------+--+------+--+------+--+----------+<br/>"
        "<br/>"
        "&nbsp;Edges: C1-&gt;C2 | C3-&gt;C1,C2,C5 | C4-&gt;C1,C2,C5 | C5-&gt;C1,C2,C6 | C6-&gt;C2,C4,C5"
        "</font>"
    )
    story.append(Paragraph(graph_text, body_style))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Updated Activity 4 Report</font>", body_style))

    doc.build(story)
    print(f"Generated {output_filename} successfully.")

if __name__ == '__main__':
    create_activity_4_pdf()
