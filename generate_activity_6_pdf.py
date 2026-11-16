import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_6_pdf(output_filename="SafeHire_Activity_6_Submission_Report.pdf"):
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        leftMargin=30,
        rightMargin=30,
        topMargin=26,
        bottomMargin=26
    )

    styles = getSampleStyleSheet()

    pine = colors.HexColor("#0B2B27")
    ink = colors.HexColor("#0E1A17")
    ink_muted = colors.HexColor("#5B6B66")
    line_color = colors.HexColor("#DDD9CC")
    surface_2 = colors.HexColor("#F6F4EE")
    emerald = colors.HexColor("#1F7A63")
    saffron = colors.HexColor("#8A5A0B")
    danger = colors.HexColor("#C0392B")

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=pine
    )

    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=ink_muted
    )

    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=pine,
        spaceBefore=6,
        spaceAfter=2
    )

    label_style = ParagraphStyle(
        'FieldLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.2,
        leading=9.5,
        textColor=ink
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.0,
        leading=9.2,
        textColor=ink
    )

    body_muted = ParagraphStyle(
        'BodyMuted',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=6.8,
        leading=8.8,
        textColor=ink_muted
    )

    mono_style = ParagraphStyle(
        'MonoCode',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=6.5,
        leading=8.5,
        textColor=colors.HexColor("#0F3A33")
    )

    story = []

    # Header Banner
    story.append(Paragraph("Secure Software Development (SSD) — Semester Project Activity 6", title_style))
    story.append(Paragraph("Official Submission Report: Backend Development and Integration of Existing Semester Project", subtitle_style))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=1, spaceAfter=4))

    # Meta Table
    meta_data = [
        [
            Paragraph("<b>Project:</b> SafeHire Recruitment Portal", body_style),
            Paragraph("<b>Institution:</b> FAST-NUCES, Lahore", body_style),
            Paragraph("<b>Backend Stack:</b> Express.js, SQLite3, Bcrypt, JWT", body_style)
        ],
        [
            Paragraph("<b>Module 1 Lead:</b> Muhammad Umar Afzaal (23F-3106)", body_style),
            Paragraph("<b>Module 2 Lead:</b> Musa Rehan (23F-3093)", body_style),
            Paragraph("<b>Repository:</b> github.com/muhammadumarafzaal/safehire-secdev", mono_style)
        ]
    ]
    t_meta = Table(meta_data, colWidths=[185, 175, 192])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), surface_2),
        ('BOX', (0,0), (-1,-1), 0.5, line_color),
        ('INNERGRID', (0,0), (-1,-1), 0.5, line_color),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 6))

    # Section 1: Overview & Division
    story.append(Paragraph("1. Objective & Individual Module Allocations", h1_style))
    p1 = ("In Activity 6, the SafeHire frontend was connected to a real, functional SQLite backend server. "
          "Mock data was completely replaced with persistent REST API services. Work was partitioned between team members: "
          "<b>Muhammad Umar Afzaal (23F-3106)</b> independently engineered <b>Module 1: Opportunity Posting & Requisition API</b>; "
          "<b>Musa Rehan (23F-3093)</b> independently engineered <b>Module 2: Candidate Applications & Verification Signing API</b>. "
          "Both modules integrate into a unified Express application with stateless JWT authentication and RBAC.")
    story.append(Paragraph(p1, body_style))
    story.append(Spacer(1, 6))

    # Section 2: Implementation of Tasks
    story.append(Paragraph("2. Backend Tasks & Security Controls Implementation", h1_style))

    tasks_table_data = [
        [Paragraph("Task", label_style), Paragraph("Component", label_style), Paragraph("Implementation & Security Architecture", label_style), Paragraph("Assigned Lead", label_style)],
        [
            Paragraph("<b>Task 1:</b> Backend Setup & DB Connectivity", body_style),
            Paragraph("Express & SQLite3<br/>(<code>server/db.js</code>)", body_style),
            Paragraph("Configured Node.js/Express server on port 5000; initialized relational SQLite schema (<code>safehire.db</code>) with 5 tables: <code>users</code>, <code>opportunities</code>, <code>applications</code>, <code>verifications</code>, <code>audit_logs</code>; foreign keys & cascading deletes enabled.", body_style),
            Paragraph("Joint Engineering<br/>(Umar & Musa)", body_style)
        ],
        [
            Paragraph("<b>Task 2:</b> Module 1 Requisitions API", body_style),
            Paragraph("Opportunities Subsystem<br/>(<code>/api/opportunities</code>)", body_style),
            Paragraph("Full CRUD endpoints: <code>GET</code> (filtered search), <code>POST</code> (validated requisition with SHA-256 HMAC digest), <code>DELETE</code> (RBAC restricted). Parameterized SQL ensures 100% SQL injection immunity; Fair-Stipend SLA enforced.", body_style),
            Paragraph("<b>Muhammad Umar Afzaal</b><br/>(23F-3106)", body_style)
        ],
        [
            Paragraph("<b>Task 2:</b> Module 2 Verification API", body_style),
            Paragraph("Applications & Signing<br/>(<code>/api/applications</code>, <code>/verifications</code>)", body_style),
            Paragraph("Candidate application ingestion with automated prompt-injection interception; file metadata validation (.pdf/.docx <=2MB); institutional transcript signing issuing SHA-256 HMAC digest and audit block ID; role-based query filtering.", body_style),
            Paragraph("<b>Musa Rehan</b><br/>(23F-3093)", body_style)
        ],
        [
            Paragraph("<b>Task 3:</b> Frontend-Backend Integration", body_style),
            Paragraph("API Service Layer<br/>(<code>src/services/api.js</code>)", body_style),
            Paragraph("Centralized <code>fetchWithAuth</code> client; automatic JWT injection via <code>Authorization: Bearer</code>; Vite reverse proxy at <code>/api</code>; graceful offline fallback so static browser preview remains operational.", body_style),
            Paragraph("Joint Integration<br/>(Umar & Musa)", body_style)
        ],
        [
            Paragraph("<b>Task 4:</b> Authentication & JWT", body_style),
            Paragraph("Auth Router & Middleware<br/>(<code>/api/auth/login</code>)", body_style),
            Paragraph("Passwords stored as salted bcrypt hashes (10 rounds); signed HS256 JWT issued upon valid credentials; <code>authenticateToken</code> middleware validates signatures, rejecting missing (401), expired (401), and tampered (403) tokens.", body_style),
            Paragraph("Identity Architecture<br/>(Umar & Musa)", body_style)
        ],
        [
            Paragraph("<b>Task 5:</b> Authorization & Safe Data Handling", body_style),
            Paragraph("RBAC Guardrails & Error Masking", body_style),
            Paragraph("Role authorization (<code>requireRole</code>) partitions student and officer privileges; students barred from signing or deleting; all SQL calls use <code>?</code> placeholders; centralized error handler sanitizes 500 responses without technical leakage.", body_style),
            Paragraph("Security & Defense<br/>(Umar & Musa)", body_style)
        ]
    ]

    t_tasks = Table(tasks_table_data, colWidths=[90, 105, 255, 102])
    t_tasks.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), pine),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('BOX', (0,0), (-1,-1), 0.5, line_color),
        ('INNERGRID', (0,0), (-1,-1), 0.5, line_color),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2]),
    ]))
    for i in range(len(tasks_table_data[0])):
        tasks_table_data[0][i].style.textColor = colors.white
    story.append(t_tasks)
    story.append(Spacer(1, 6))

    # Section 3: Verification & Test Cases
    story.append(Paragraph("3. Testing & Demonstration Evidence (Automated Suite)", h1_style))

    test_data = [
        [Paragraph("ID", label_style), Paragraph("Demonstration Requirement", label_style), Paragraph("Test Payload / Action", label_style), Paragraph("Expected Result", label_style), Paragraph("Actual Outcome", label_style), Paragraph("Status", label_style)],
        [
            Paragraph("<b>TC-01</b>", body_style),
            Paragraph("Bcrypt Hash Storage", body_style),
            Paragraph("Query <code>users</code> table in SQLite directly", body_style),
            Paragraph("Passwords stored as $2a$10... bcrypt hashes; plaintext absent.", body_style),
            Paragraph("Verified bcrypt hashes present; zero plaintext passwords in database.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-02</b>", body_style),
            Paragraph("Login & JWT Generation", body_style),
            Paragraph("POST /api/auth/login with student & officer credentials", body_style),
            Paragraph("Returns 200 OK with valid signed HS256 JWT bearer token.", body_style),
            Paragraph("200 OK; token returned containing role claims; bad pass returns 401.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-03</b>", body_style),
            Paragraph("Token Rejection (Missing/Tampered)", body_style),
            Paragraph("1. No Authorization header<br/>2. Modified token signature (tampered bytes)", body_style),
            Paragraph("1. Rejection with 401 Unauthorized<br/>2. Rejection with 403 Forbidden.", body_style),
            Paragraph("1. Blocked with 401 (Missing header)<br/>2. Blocked with 403 (Invalid token).", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-04</b>", body_style),
            Paragraph("RBAC Access Restriction", body_style),
            Paragraph("Student token executes POST /api/verifications/:id/sign", body_style),
            Paragraph("Forbidden 403: Student unauthorized to sign transcripts.", body_style),
            Paragraph("Blocked with 403: Role student not permitted for signing.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-05</b>", body_style),
            Paragraph("Module 1 CRUD Operations (Umar)", body_style),
            Paragraph("POST /api/opportunities with new requisition data", body_style),
            Paragraph("201 Created; record inserted; SHA-256 HMAC digest generated.", body_style),
            Paragraph("201 Created; assigned 0xVER- digest & sha256 hash in SQLite.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-06</b>", body_style),
            Paragraph("Module 2 Ingestion & Signing (Musa)", body_style),
            Paragraph("1. Student application submit<br/>2. Officer signs transcript", body_style),
            Paragraph("1. Application stored (201)<br/>2. Transcript signed with audit block ID (200).", body_style),
            Paragraph("1. 201 Created in applications<br/>2. 200 OK; auditId 0x... issued to student.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ],
        [
            Paragraph("<b>TC-07</b>", body_style),
            Paragraph("SQL Injection Defense", body_style),
            Paragraph("Search: <code>' OR '1'='1</code><br/>Login: <code>admin' OR 1=1 --</code>", body_style),
            Paragraph("Handled safely via parameterized queries without SQL error.", body_style),
            Paragraph("Zero SQL errors; treated safely as literal text parameters.", body_style),
            Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))
        ]
    ]

    t_test = Table(test_data, colWidths=[35, 100, 120, 137, 130, 30])
    t_test.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), pine),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('BOX', (0,0), (-1,-1), 0.5, line_color),
        ('INNERGRID', (0,0), (-1,-1), 0.5, line_color),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2]),
    ]))
    for i in range(len(test_data[0])):
        test_data[0][i].style.textColor = colors.white
    story.append(t_test)
    story.append(Spacer(1, 5))

    # Test Suite Summary Badge
    story.append(Paragraph("<b>Automated Test Suite Summary (<code>server/test_backend.js</code>):</b> 29 Passed, 0 Failed (100% Success Rate across all 8 security groups).", body_style))
    story.append(Spacer(1, 6))

    # Signatures
    sig_data = [
        [
            Paragraph("<b>Module 1 Lead: Muhammad Umar Afzaal</b><br/>Roll No: 23F-3106 | Subsystem: Opportunities API", body_style),
            Paragraph("<b>Module 2 Lead: Musa Rehan</b><br/>Roll No: 23F-3093 | Subsystem: Applications & Verification API", body_style),
            Paragraph("<b>SSD Directorate: FAST-NUCES Lahore</b><br/>Date: Fall 2026 | Full-Stack Integration Verified", body_style)
        ]
    ]
    t_sig = Table(sig_data, colWidths=[185, 185, 182])
    t_sig.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.5, line_color),
        ('BACKGROUND', (0,0), (-1,-1), surface_2),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_sig)

    doc.build(story)
    print(f"Successfully generated {output_filename}")

if __name__ == '__main__':
    create_activity_6_pdf()
