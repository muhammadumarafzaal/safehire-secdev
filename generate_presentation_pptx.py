import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# SafeHire Editorial Color Palette
PINE = RGBColor(0x0B, 0x2B, 0x27)
PINE_LIGHT = RGBColor(0x13, 0x42, 0x3C)
EMERALD = RGBColor(0x1F, 0x7A, 0x63)
MINT = RGBColor(0x6E, 0xE7, 0xB7)
MINT_SOFT = RGBColor(0xE8, 0xF5, 0xF0)
IVORY = RGBColor(0xF6, 0xF4, 0xEE)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x0E, 0x1A, 0x17)
MUTED = RGBColor(0x52, 0x63, 0x5E)
BORDER = RGBColor(0xD4, 0xCF, 0xC2)
CRIMSON = RGBColor(0xC0, 0x39, 0x2B)
CRIMSON_BG = RGBColor(0xFD, 0xED, 0xEC)
AMBER = RGBColor(0xD9, 0x77, 0x06)
AMBER_BG = RGBColor(0xFF, 0xF8, 0xE7)


def set_slide_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, left, top, width, height, fill_color, border_color=None, border_pt=1.0, rounded=False):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, Inches(left), Inches(top), Inches(width), Inches(height))
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_pt)
    else:
        shape.line.fill.background()
    if rounded and len(shape.adjustments) > 0:
        shape.adjustments[0] = 0.04
    return shape


def add_textbox(slide, left, top, width, height, text="", font_size=14, bold=False,
                color=INK, align=PP_ALIGN.LEFT, font_name="Calibri", anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.03)
    tf.margin_bottom = Inches(0.03)
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color
    return tb


def add_bullets(slide, left, top, width, height, items, font_size=12.5, color=INK, space_after=6):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        if isinstance(item, tuple):
            lead, rest = item
            r1 = p.add_run()
            r1.text = "• " + lead + " "
            r1.font.name = "Calibri"
            r1.font.size = Pt(font_size)
            r1.font.bold = True
            r1.font.color.rgb = PINE
            r2 = p.add_run()
            r2.text = rest
            r2.font.name = "Calibri"
            r2.font.size = Pt(font_size)
            r2.font.bold = False
            r2.font.color.rgb = color
        else:
            r = p.add_run()
            r.text = "• " + item
            r.font.name = "Calibri"
            r.font.size = Pt(font_size)
            r.font.color.rgb = color
    return tb


def add_header(slide, section_tag, title, slide_num, total_slides=12, time_hint=""):
    set_slide_bg(slide, IVORY)
    # Top Pine bar
    add_rect(slide, 0, 0, 13.333, 0.92, PINE)
    add_rect(slide, 0, 0.92, 13.333, 0.05, EMERALD)

    add_textbox(slide, 0.55, 0.10, 8.5, 0.28, section_tag.upper(),
                font_size=10, bold=True, color=MINT)
    add_textbox(slide, 0.55, 0.34, 10.6, 0.50, title,
                font_size=22, bold=True, color=WHITE)

    if time_hint:
        pill = add_rect(slide, 11.15, 0.24, 1.65, 0.40, PINE_LIGHT, border_color=EMERALD, border_pt=1.0, rounded=True)
        add_textbox(slide, 11.15, 0.24, 1.65, 0.40, time_hint,
                    font_size=10.5, bold=True, color=MINT, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    # Footer bar
    add_rect(slide, 0, 7.12, 13.333, 0.38, WHITE, border_color=BORDER, border_pt=0.5)
    add_textbox(slide, 0.55, 7.15, 9.5, 0.30,
                "SafeHire  |  FAST-NUCES Lahore — Secure Software Development (Fall 2026)  |  Umar Afzaal (23F-3106) & Musa Rehan (23F-3093)",
                font_size=9.5, color=MUTED, anchor=MSO_ANCHOR.MIDDLE)
    add_textbox(slide, 11.6, 7.15, 1.2, 0.30, f"Slide {slide_num} / {total_slides}",
                font_size=9.5, bold=True, color=PINE, align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.MIDDLE)


def add_table_styled(slide, left, top, width, height, rows, col_widths, font_size=10.0, header_bg=PINE):
    table_shape = slide.shapes.add_table(len(rows), len(rows[0]), Inches(left), Inches(top), Inches(width), Inches(height))
    table = table_shape.table
    for i, w in enumerate(col_widths):
        table.columns[i].width = Inches(w)

    for r_idx, row in enumerate(rows):
        for c_idx, val in enumerate(row):
            cell = table.cell(r_idx, c_idx)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_left = Inches(0.08)
            cell.margin_right = Inches(0.08)
            cell.margin_top = Inches(0.04)
            cell.margin_bottom = Inches(0.04)
            cell.fill.solid()
            if r_idx == 0:
                cell.fill.fore_color.rgb = header_bg
            elif r_idx % 2 == 1:
                cell.fill.fore_color.rgb = WHITE
            else:
                cell.fill.fore_color.rgb = IVORY

            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            run = p.add_run()
            run.text = str(val)
            run.font.name = "Calibri"
            run.font.size = Pt(font_size if r_idx > 0 else font_size + 0.5)
            if r_idx == 0:
                run.font.bold = True
                run.font.color.rgb = WHITE
            else:
                is_pass = str(val).strip() in ("PASS", "FIXED / PASS")
                run.font.bold = (c_idx == 0 or is_pass)
                run.font.color.rgb = EMERALD if is_pass else INK
    return table_shape


def add_screenshot_box(slide, img_path, left, top, width, height, caption):
    add_rect(slide, left, top, width, height, WHITE, border_color=BORDER, border_pt=1.0, rounded=False)
    if os.path.exists(img_path):
        slide.shapes.add_picture(img_path, Inches(left + 0.06), Inches(top + 0.06),
                                 width=Inches(width - 0.12), height=Inches(height - 0.42))
    else:
        add_textbox(slide, left + 0.1, top + 0.5, width - 0.2, 0.5, "[Screenshot Pending]",
                    font_size=11, color=MUTED, align=PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.06, top + height - 0.34, width - 0.12, 0.30, caption,
                font_size=9.5, bold=True, color=PINE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)


def build_presentation(output_path="SafeHire_Final_Security_Presentation.pptx"):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # ==================== SLIDE 1: TITLE ====================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s1, PINE)
    add_rect(s1, 0, 0, 0.28, 7.5, EMERALD)
    add_rect(s1, 0.9, 0.85, 3.6, 0.38, PINE_LIGHT, border_color=EMERALD, border_pt=1.0, rounded=True)
    add_textbox(s1, 0.9, 0.85, 3.6, 0.38, "SECURE SOFTWARE DEVELOPMENT (SSD)",
                font_size=11, bold=True, color=MINT, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    add_textbox(s1, 0.9, 1.45, 11.4, 1.2,
                "SafeHire: Verified Credential &\nSkill-Match Recruitment Portal",
                font_size=40, bold=True, color=WHITE)
    add_textbox(s1, 0.9, 2.95, 11.2, 0.65,
                "Final Security-Focused Project Presentation & Live Demonstration\nFAST-NUCES, Lahore Campus  •  Fall 2026  •  Maximum Time: 10 Minutes",
                font_size=16, color=RGBColor(0xD1, 0xE7, 0xDF))

    # Member Cards on Title Slide
    add_rect(s1, 0.9, 4.10, 5.45, 1.75, PINE_LIGHT, border_color=EMERALD, border_pt=1.2, rounded=True)
    add_textbox(s1, 1.15, 4.25, 5.0, 0.32, "MEMBER 1  •  MODULE 1 & AUTH CORE", font_size=10.5, bold=True, color=MINT)
    add_textbox(s1, 1.15, 4.58, 5.0, 0.40, "Muhammad Umar Afzaal (23F-3106)", font_size=18, bold=True, color=WHITE)
    add_textbox(s1, 1.15, 5.02, 5.0, 0.65, "Opportunity CRUD (POST/PUT/DELETE), Officer Requisition Governance, Protected Route Guardrails, JWT/JTI Logout & Rate Limiter",
                font_size=11.5, color=RGBColor(0xD8, 0xE6, 0xE1))

    add_rect(s1, 6.65, 4.10, 5.75, 1.75, PINE_LIGHT, border_color=EMERALD, border_pt=1.2, rounded=True)
    add_textbox(s1, 6.90, 4.25, 5.3, 0.32, "MEMBER 2  •  MODULE 2, APPS & VERIFICATIONS", font_size=10.5, bold=True, color=MINT)
    add_textbox(s1, 6.90, 4.58, 5.3, 0.40, "Musa Rehan (23F-3093)", font_size=18, bold=True, color=WHITE)
    add_textbox(s1, 6.90, 5.02, 5.3, 0.65, "Catalog Explorer, Prompt & File Screening, Selective Contact Disclosure, Transcript HMAC Signing, Dashboards & IDOR Guards",
                font_size=11.5, color=RGBColor(0xD8, 0xE6, 0xE1))

    # Bottom Metric Strip
    metrics = [
        ("43 / 43 PASS", "Automated Security Tests"),
        ("7 SQLite Tables", "FK & CHECK Constraints"),
        ("6 Weaknesses Fixed", "Verified Retest Pass"),
        ("Live + GitHub CI", "safehire-secdev.vercel.app")
    ]
    for idx, (val, lbl) in enumerate(metrics):
        x = 0.9 + idx * 2.92
        add_rect(s1, x, 6.20, 2.72, 0.85, RGBColor(0x07, 0x1E, 0x1B), border_color=EMERALD, border_pt=0.8, rounded=True)
        add_textbox(s1, x + 0.1, 6.26, 2.52, 0.38, val, font_size=15, bold=True, color=MINT, align=PP_ALIGN.CENTER)
        add_textbox(s1, x + 0.1, 6.65, 2.52, 0.30, lbl, font_size=10, color=WHITE, align=PP_ALIGN.CENTER)

    # ==================== SLIDE 2: OVERVIEW & DEMO ACCOUNTS ====================
    s2 = prs.slides.add_slide(blank_layout)
    add_header(s2, "1. Project Overview", "Purpose, Core Capabilities & Dummy Demo Accounts", 2, time_hint="0:00 – 0:45 | Umar")

    add_rect(s2, 0.55, 1.22, 6.0, 2.55, WHITE, border_color=BORDER, border_pt=1.0, rounded=True)
    add_textbox(s2, 0.78, 1.35, 5.5, 0.35, "Problem Solved by SafeHire", font_size=15, bold=True, color=PINE)
    add_bullets(s2, 0.78, 1.75, 5.5, 1.9, [
        ("Fake Academic Claims:", "Standard portals accept unverified CGPAs & PDFs; SafeHire uses Officer HMAC-SHA256 transcript signing."),
        ("Over-Exposed Student PII:", "Recruiters see raw emails/CNICs too early; SafeHire masks PII until Mutual Consent accept."),
        ("Weak Role Boundaries:", "Separation of Duties strictly partitions Student vs Placement Officer actions in Express middleware."),
        ("Untrusted Inputs:", "Defends against XSS, SQLi, LLM prompt injection, malicious executables, and credential stuffing.")
    ], font_size=11.5, space_after=5)

    add_rect(s2, 6.78, 1.22, 6.0, 2.55, MINT_SOFT, border_color=EMERALD, border_pt=1.0, rounded=True)
    add_textbox(s2, 7.0, 1.35, 5.5, 0.35, "Core Functional Modules", font_size=15, bold=True, color=PINE)
    add_bullets(s2, 7.0, 1.75, 5.5, 1.9, [
        ("Auth & Route Guardrails:", "Bcrypt + HS256 JWT (jti), server logout revocation, sliding-window rate limiting, live strength meter."),
        ("Module 1 (Umar Afzaal):", "Post, edit (PUT), and revoke (DELETE) verified opportunities with SHA-256 digests."),
        ("Module 2 (Musa Rehan):", "Browse verified catalog, apply with prompt & file screening, track status & contact reveal consent."),
        ("Officer Governance:", "Transcript HMAC signing queue, corporate partner vetting, opportunity governance & immutable audit logs.")
    ], font_size=11.5, space_after=5)

    add_textbox(s2, 0.55, 3.98, 12.2, 0.32, "Separate Demonstration Accounts (Dummy / Test Data — Zero Real Personal PII)", font_size=13.5, bold=True, color=PINE)
    add_table_styled(s2, 0.55, 4.35, 12.23, 2.45, [
        ["Role / Account Type", "Email", "Password", "ID / Roll No", "Purpose in 10-Min Live Demo"],
        ["Role 1: Student 1", "m.umar@nu.edu.pk", "SafeHire#2026!Sec", "23F-3106", "Login, M1/M2 flow, Privacy Lock, and RBAC 403 rejection test"],
        ["Role 1B: Student 2", "m.musa@nu.edu.pk", "MusaHire#2026!Sec", "23F-3093", "Horizontal IDOR isolation verification (cross-student block)"],
        ["Role 2: Placement Officer", "placement.officer@nu.edu.pk", "Officer#2026!Safe", "PO-FAST-092", "HMAC Transcript Sign, Masked Email, Company Vetting, Revoke Job"]
    ], [2.2, 2.5, 2.1, 1.4, 4.03], font_size=10.5)

    # ==================== SLIDE 3: SYSTEM ARCHITECTURE ====================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "1. System Architecture", "Three-Tier Defense-in-Depth Security Architecture", 3, time_hint="0:45 – 1:30 | Umar")

    # Tier 1: Frontend
    add_rect(s3, 0.55, 1.25, 3.65, 4.55, WHITE, border_color=PINE, border_pt=1.5, rounded=True)
    add_rect(s3, 0.55, 1.25, 3.65, 0.55, PINE)
    add_textbox(s3, 0.7, 1.32, 3.35, 0.42, "TIER 1: React 18 + Vite Client", font_size=13.5, bold=True, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
    add_bullets(s3, 0.72, 1.92, 3.35, 3.7, [
        ("Protected Routing (App.jsx):", "Defaults user = null; verifies JWT via /api/auth/me; guards Dashboard & Post Job."),
        ("Token Storage:", "JWT in sessionStorage only; zero plaintext passwords or raw CNICs cached."),
        ("Client Pre-Screening:", "Live strength helper, HTML/XSS checks, prompt-injection & .pdf/.docx checks."),
        ("Fail-Closed api.js:", "Separates real HTTP 400/401/403 (isApiError) from offline fallback — never masks denials.")
    ], font_size=11, space_after=7)

    # Arrow 1 -> 2
    add_textbox(s3, 4.22, 3.10, 0.65, 0.85, "HTTPS\nBearer\nJWT\n==>", font_size=10, bold=True, color=EMERALD, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    # Tier 2: Backend API
    add_rect(s3, 4.90, 1.25, 4.15, 4.55, WHITE, border_color=EMERALD, border_pt=1.5, rounded=True)
    add_rect(s3, 4.90, 1.25, 4.15, 0.55, EMERALD)
    add_textbox(s3, 5.05, 1.32, 3.85, 0.42, "TIER 2: Express 5 Security Gateway", font_size=13.5, bold=True, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
    add_bullets(s3, 5.08, 1.92, 3.82, 3.7, [
        ("Headers & CORS:", "CSP, HSTS, X-Frame-Options: DENY, nosniff, and explicit origin allowlist."),
        ("Auth & Blacklist:", "Sliding-window login rate limiter (429), JWT signature check + SQLite JTI revocation."),
        ("RBAC & IDOR Middleware:", "requireRole('student' / 'placement_officer') + record ownership verification (403)."),
        ("Validation & Sanitization:", "Shared containsUnsafeHtmlOrXss, prompt scanner, file metadata regex, safe error masking.")
    ], font_size=11, space_after=7)

    # Arrow 2 -> 3
    add_textbox(s3, 9.08, 3.10, 0.62, 0.85, "Param\nSQL\n(?)\n==>", font_size=10, bold=True, color=PINE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    # Tier 3: Database
    add_rect(s3, 9.72, 1.25, 3.05, 4.55, MINT_SOFT, border_color=PINE, border_pt=1.5, rounded=True)
    add_rect(s3, 9.72, 1.25, 3.05, 0.55, PINE)
    add_textbox(s3, 9.85, 1.32, 2.80, 0.42, "TIER 3: SQLite3 (7 Tables)", font_size=13.5, bold=True, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
    add_bullets(s3, 9.88, 1.92, 2.75, 3.7, [
        ("users:", "10-round salted bcrypt hashes, role CHECKs, masked PII."),
        ("opportunities:", "Verified requisitions + SHA-256 audit digests."),
        ("applications:", "FKs + contact_revealed consent flag."),
        ("verifications:", "HMAC-SHA256 transcript signatures."),
        ("company_vetting:", "Persistent partner approval state."),
        ("audit_logs & revoked_tokens:", "Immutable security telemetry & JWT blacklist.")
    ], font_size=10.5, space_after=5)

    # Bottom Live Environment Banner
    add_rect(s3, 0.55, 6.02, 12.23, 0.85, AMBER_BG, border_color=AMBER, border_pt=1.2, rounded=True)
    add_textbox(s3, 0.78, 6.08, 11.8, 0.72,
                "LIVE DEPLOYMENT: Frontend https://safehire-secdev.vercel.app/  |  Backend API https://safehire-secdev-76d03.containers.snapdeploy.app/api/health (SQLite3 connected). Note: SnapDeploy free container sleeps after 15m idle and wakes automatically on request.",
                font_size=10.5, bold=True, color=INK, anchor=MSO_ANCHOR.MIDDLE)

    # ==================== SLIDE 4: AUTHENTICATION & SESSION ====================
    s4 = prs.slides.add_slide(blank_layout)
    add_header(s4, "2. Security Implementation", "Authentication, Brute-Force Protection & Session Revocation", 4, time_hint="1:30 – 2:30 | Umar")

    add_rect(s4, 0.55, 1.20, 6.3, 5.65, WHITE, border_color=BORDER, border_pt=1.0, rounded=True)
    add_textbox(s4, 0.80, 1.35, 5.8, 0.38, "Implemented Authentication Controls", font_size=15, bold=True, color=PINE)
    add_bullets(s4, 0.80, 1.82, 5.8, 4.8, [
        ("Protected Route Guardrails (App.jsx):", "App initializes user = null; on load verifies JWT via GET /api/auth/me. Logged-out access to Dashboard or Post Opportunity redirects to Sign In."),
        ("Salted Bcrypt Password Hashing:", "All 3 seeded accounts in server/seed.js store bcrypt.hashSync(..., genSalt(10)). Zero plaintext passwords in DB or DEMO_USERS."),
        ("Live Strength Policy (password_strength_helper.js):", "Evaluates Weak ('test1'), Moderate ('Secret123'), and Strong ('SafeHire#2026!Sec') credentials in real time on LoginPage."),
        ("Brute-Force Rate Limiter (server/routes/auth.js):", "Sliding-window tracker keyed by IP + email blocks repeated failures after 8 attempts within 60s with HTTP 429 Too Many Requests."),
        ("HS256 JWT + JTI Logout Blacklist:", "Every JWT includes crypto.randomUUID() jti. POST /api/auth/logout writes jti into revoked_tokens; middleware rejects replayed tokens with 401.")
    ], font_size=11.2, space_after=8)

    add_screenshot_box(s4, os.path.join("docs", "screenshots", "02_login_password_strength.png"),
                       7.10, 1.20, 5.68, 3.65, "Live Capture: Protected Route Redirect & Password Strength Check")

    add_rect(s4, 7.10, 5.02, 5.68, 1.83, PINE, rounded=True)
    add_textbox(s4, 7.32, 5.15, 5.25, 0.30, "HOW TO CHECK LIVE IN DEMO (LOGIN PHASE)", font_size=11, bold=True, color=MINT)
    add_bullets(s4, 7.32, 5.48, 5.25, 1.25, [
        "Click Post Opportunity while logged out -> observe redirect + toast.",
        "Demo Weak vs Strong password meter -> sign in as Student 1.",
        "Inspect Network tab: POST /api/auth/login omits password_hash & CNIC."
    ], font_size=10.8, color=WHITE, space_after=4)

    # ==================== SLIDE 5: RBAC & IDOR ====================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "2. Security Implementation", "Role-Based Access Control (RBAC) & IDOR Isolation", 5, time_hint="2:30 – 3:30 | Musa")

    add_table_styled(s5, 0.55, 1.20, 6.45, 2.75, [
        ["API Operation / Privilege", "Student", "Officer", "Middleware Enforced"],
        ["POST /api/opportunities", "ALLOWED", "ALLOWED", "authenticateToken"],
        ["DELETE /api/opportunities/:id", "403 BLOCKED", "ALLOWED", "requireRole('placement_officer')"],
        ["POST /api/applications", "ALLOWED", "403 BLOCKED", "requireRole('student')"],
        ["POST /api/verifications/:id/sign", "403 BLOCKED", "ALLOWED", "requireRole('placement_officer')"],
        ["PATCH /api/companies/:id/status", "403 BLOCKED", "ALLOWED", "requireRole('placement_officer')"]
    ], [2.45, 1.05, 1.05, 1.90], font_size=9.8)

    add_rect(s5, 0.55, 4.15, 6.45, 2.70, MINT_SOFT, border_color=EMERALD, border_pt=1.0, rounded=True)
    add_textbox(s5, 0.78, 4.28, 6.0, 0.35, "Horizontal IDOR Prevention (Cross-User Isolation)", font_size=14, bold=True, color=PINE)
    add_bullets(s5, 0.78, 4.68, 6.0, 2.05, [
        ("Role-Partitioned Queue:", "GET /api/verifications returns all records only to Placement Officers; students are SQL-scoped with WHERE roll_no = ?."),
        ("Owner Check on Every ID:", "GET/DELETE /api/applications/:id, PATCH /accept, and GET /verifications/:id verify JWT req.user.id / rollNo against DB owner."),
        ("Forensic Audit Trail:", "Blocked horizontal IDOR attempts write IDOR_ACCESS_BLOCKED into SQLite audit_logs with random hex blockHash.")
    ], font_size=10.8, space_after=6)

    add_screenshot_box(s5, os.path.join("docs", "screenshots", "03_student_portal_rbac_403.png"),
                       7.22, 1.20, 5.56, 3.65, "Live Capture: Student Role Blocked (403 Forbidden) on Transcript Sign")

    add_rect(s5, 7.22, 5.02, 5.56, 1.83, WHITE, border_color=CRIMSON, border_pt=1.2, rounded=True)
    add_textbox(s5, 7.42, 5.14, 5.15, 0.30, "LIVE RBAC & IDOR VERIFICATION", font_size=11, bold=True, color=CRIMSON)
    add_bullets(s5, 7.42, 5.46, 5.15, 1.25, [
        "In Student Portal, click the RBAC Sign Transcript test button.",
        "Network tab shows real HTTP 403 Forbidden from backend -> AccessDeniedModal renders (error is never swallowed).",
        "Student 1 requesting REQ-3093 or APP-102 is blocked with 403."
    ], font_size=10.5, space_after=4)

    # ==================== SLIDE 6: INPUT VALIDATION, SQLi, XSS & PROMPT INJECTION ====================
    s6 = prs.slides.add_slide(blank_layout)
    add_header(s6, "2. Security Implementation", "Input Validation, SQL Injection, XSS & Prompt Injection", 6, time_hint="3:30 – 4:30 | Umar & Musa")

    add_rect(s6, 0.55, 1.20, 6.05, 3.15, WHITE, border_color=BORDER, border_pt=1.0, rounded=True)
    add_textbox(s6, 0.78, 1.32, 5.6, 0.35, "Server-Side Validation & SQLi Immunity", font_size=14, bold=True, color=PINE)
    add_bullets(s6, 0.78, 1.72, 5.6, 2.5, [
        ("Strict Schema Bounds (opportunities.js):", "Title 4–80 chars, Company 2–60, Desc 20–1000, Stipend PKR 30,000–500,000, CGPA 2.00–4.00, enum category/mode/status."),
        ("Parameterized SQL Everywhere:", "100% of queries use ? placeholders (e.g., WHERE LOWER(email) = ?, LIKE ?). SQLite PRAGMA foreign_keys = ON + CHECK constraints."),
        ("Defense-in-Depth Headers (server.js):", "Content-Security-Policy (default-src 'none'), HSTS, X-Frame-Options: DENY, nosniff, and strict CORS origin allowlist.")
    ], font_size=10.8, space_after=6)

    add_rect(s6, 6.78, 1.20, 6.00, 3.15, WHITE, border_color=BORDER, border_pt=1.0, rounded=True)
    add_textbox(s6, 7.00, 1.32, 5.55, 0.35, "Anti-XSS & Prompt Injection Scanner", font_size=14, bold=True, color=PINE)
    add_bullets(s6, 7.00, 1.72, 5.55, 2.5, [
        ("Shared XSS Detector (security.js):", "containsUnsafeHtmlOrXss() rejects <script>, <img onerror=...>, <svg onload=...>, and javascript: across title, company, tags, notes."),
        ("Safe React Rendering:", "Zero dangerouslySetInnerHTML usage; catalog search strips <script> and <> before display & query."),
        ("LLM Prompt-Injection Filter (applications.js):", "Blocks adversarial overrides ('ignore previous', 'system prompt', 'rate 100%', 'jailbreak') in candidate notes (HTTP 400).")
    ], font_size=10.8, space_after=6)

    add_screenshot_box(s6, os.path.join("docs", "screenshots", "06_module1_xss_validation_blocked.png"),
                       0.55, 4.52, 6.05, 2.40, "Module 1: Server + Client Blocking <script> & <img onerror=...> Payloads")
    add_screenshot_box(s6, os.path.join("docs", "screenshots", "05_module2_prompt_injection_blocked.png"),
                       6.78, 4.52, 6.00, 2.40, "Module 2: Prompt Injection & XSS Intercepted Inside ApplicationModal")

    # ==================== SLIDE 7: FILE SECURITY & DATA MINIMIZATION ====================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "2. Security Implementation", "Secure File Handling & Sensitive Information Management", 7, time_hint="4:30 – 5:15 | Musa")

    add_rect(s7, 0.55, 1.20, 6.15, 2.68, WHITE, border_color=CRIMSON, border_pt=1.0, rounded=True)
    add_textbox(s7, 0.78, 1.32, 5.7, 0.35, "Strict File Screening (Client + Server Parity)", font_size=14, bold=True, color=PINE)
    add_bullets(s7, 0.78, 1.70, 5.7, 2.05, [
        ("Single-Extension Whitelist:", "SAFE_FILENAME_REGEX permits only single-extension .pdf and .docx files (<=115 chars)."),
        ("Double-Extension & Traversal Block:", "DOUBLE_EXEC_EXT_REGEX blocks resume.exe.pdf / .sh.pdf; rejects .., /, and \\ characters."),
        ("Exact Byte Bounds (1 B .. 2 MB):", "Explicit Number.isFinite(size) && size > 0 && size <= 2MB prevents both 0-byte empty bypasses and DoS uploads (e.g. 7.5 MB).")
    ], font_size=10.8, space_after=5)

    add_rect(s7, 0.55, 4.05, 6.15, 2.80, MINT_SOFT, border_color=EMERALD, border_pt=1.0, rounded=True)
    add_textbox(s7, 0.78, 4.18, 5.7, 0.35, "GDPR Data Minimization & Secret Management", font_size=14, bold=True, color=PINE)
    add_bullets(s7, 0.78, 4.56, 5.7, 2.15, [
        ("No Credential Leaks:", "DEMO_USERS contains zero passwords; password_hash and raw CNIC are excluded from /login and /me JSON payloads."),
        ("Owner-Only PII Endpoint:", "Unmasked phone & CNIC only via authenticated GET /api/auth/pii."),
        ("Consent-Driven Email Masking:", "Officer application queue shows m.•••••@nu.edu.pk until Student accepts interview (contact_revealed = 1)."),
        ("Environment Secrets:", "JWT_SECRET and INSTITUTIONAL_SIGNING_SECRET loaded via process.env with production warnings.")
    ], font_size=10.6, space_after=5)

    add_screenshot_box(s7, os.path.join("docs", "screenshots", "04_module2_file_validation_rejected.png"),
                       6.92, 1.20, 5.86, 3.60, "Live Capture: .exe, .exe.pdf, 0-Byte & 7.5 MB File Upload Blocked")

    add_rect(s7, 6.92, 4.98, 5.86, 1.87, WHITE, border_color=PINE, border_pt=1.0, rounded=True)
    add_textbox(s7, 7.12, 5.10, 5.45, 0.32, "SELECTIVE DISCLOSURE WORKFLOW (SQLite Persisted)", font_size=11, bold=True, color=PINE)
    add_bullets(s7, 7.12, 5.44, 5.45, 1.30, [
        "1. Student applies -> contact_revealed = 0 (email masked for Officer).",
        "2. Officer clicks Offer Interview -> PATCH /api/applications/:id/offer.",
        "3. Owner Student accepts -> PATCH /accept sets contact_revealed = 1."
    ], font_size=10.5, space_after=4)

    # ==================== SLIDE 8: LIVE SECURITY TESTING (EXPECTED VS ACTUAL) ====================
    s8 = prs.slides.add_slide(blank_layout)
    add_header(s8, "3. Live Security Testing", "Security Test Cases: Expected vs Actual Results (43/43 Passed)", 8, time_hint="5:15 – 6:30 | Umar & Musa")

    add_table_styled(s8, 0.55, 1.15, 12.23, 5.75, [
        ["Test ID", "Attack / Test Case", "Expected Security Result", "Actual Observed Result", "Status"],
        ["SEC-01", "Unauthenticated GET /me, POST /opportunities, UI /dashboard", "Return 401 Unauthorized; UI redirects to Sign In", "401 returned; App.jsx redirected visitor to Sign In", "PASS"],
        ["SEC-02", "Tampered Bearer JWT sent to /api/auth/me", "Reject invalid signature with 403 Forbidden", "Rejected with 403 Forbidden (signature check failed)", "PASS"],
        ["SEC-03", "Student calls /sign, /DELETE job, /vet; Officer calls /apply", "Enforce RBAC separation with 403 Forbidden", "All 4 cross-role requests returned 403; AccessDeniedModal", "PASS"],
        ["SEC-04", "Horizontal IDOR: Student 1 accesses REQ-3093 or APP-102", "Block cross-user access (403) & log event", "All IDOR attempts returned 403 + IDOR_ACCESS_BLOCKED log", "PASS"],
        ["SEC-05", "POST /api/auth/logout -> replay captured JWT on /me", "Blacklist JWT jti; reject replay with 401", "Logout 200 OK; replayed token rejected (401 Revoked)", "PASS"],
        ["SEC-06", "Empty title, 1000+ desc, stipend 1000, CGPA 5.5", "Reject out-of-bounds inputs with HTTP 400", "Blocked client-side & server-side (400 field errors)", "PASS"],
        ["SEC-07", "XSS: <script>alert(1)</script> & <img onerror=...> payloads", "Reject forms (400); sanitize catalog search", "Form requests returned 400; zero JS executed in Chrome", "PASS"],
        ["SEC-08", "SQLi: ' OR '1'='1'; DROP TABLE users;-- in login/search", "Parameterized queries preserve DB integrity", "Handled safely; zero SQL errors; 3 users remain intact", "PASS"],
        ["SEC-09", "Files: payload.exe, resume.exe.pdf, empty 0B, 7.5 MB PDF", "Block invalid/empty/oversized metadata (400)", "All 4 invalid file cases blocked in modal & server (400)", "PASS"],
        ["SEC-10", "Inspect storage/JSON PII + 10 failed login attempts", "No password/CNIC exposed; 429 rate limit", "JWT-only sessionStorage; masked email; 429 after 8 fails", "PASS"]
    ], [0.95, 3.65, 3.35, 3.43, 0.85], font_size=9.2)

    # ==================== SLIDE 9: WEAKNESSES FOUND & IMPROVEMENTS ====================
    s9 = prs.slides.add_slide(blank_layout)
    add_header(s9, "4. Weaknesses & Improvements", "Vulnerabilities Discovered During Testing, Fixes & Retesting", 9, time_hint="6:30 – 7:45 | Musa")

    add_table_styled(s9, 0.55, 1.18, 12.23, 5.70, [
        ["#", "Weakness Identified During Testing", "Security Impact", "Corrective Measure Implemented", "Retest"],
        ["W-1", "Logout only cleared client storage; JWT remained valid for 24h on /me", "Stolen tokens usable post-logout", "Added jti UUIDs, revoked_tokens SQLite table & POST /logout check", "FIXED / PASS"],
        ["W-2", "GET /api/verifications returned all students' GPAs & notes; missing :id ownership checks", "Horizontal privilege escalation (IDOR)", "Scoped student queries by roll_no; added 403 owner guards + audit log", "FIXED / PASS"],
        ["W-3", "api.js catch() swallowed HTTP 401/403/400 rejections & ran offline toast fallback", "Unauthorized actions looked successful", "Added isApiError vs isNetworkOffline classification in api.js & all UIs", "FIXED / PASS"],
        ["W-4", "Plaintext passwords in DEMO_USERS; raw CNIC returned on /login & hardcoded secret", "Credential & KYC PII exposure", "Stripped passwords, added owner-only /api/auth/pii & env secret vars", "FIXED / PASS"],
        ["W-5", "XSS missed <img onerror>; 0-byte file falsy check skipped; .exe.pdf accepted", "Malicious payloads & empty files bypassed", "Unified containsUnsafeHtmlOrXss, DOUBLE_EXEC_EXT_REGEX, size 1B..2MB", "FIXED / PASS"],
        ["W-6", "No brute-force rate limit on /login; wildcard CORS *; Math.random() IDs", "Credential stuffing & CSRF exposure", "8-attempt rate limiter (429), CORS allowlist + CSP, crypto.randomBytes IDs", "FIXED / PASS"]
    ], [0.55, 3.45, 2.35, 4.48, 1.40], font_size=9.5)

    # ==================== SLIDE 10: INDIVIDUAL CONTRIBUTIONS ====================
    s10 = prs.slides.add_slide(blank_layout)
    add_header(s10, "5. Individual Contributions", "Team Member Module Ownership & Verified Deliverables", 10, time_hint="7:45 – 8:30 | Umar & Musa")

    # Umar Card
    add_rect(s10, 0.55, 1.22, 5.95, 5.62, WHITE, border_color=PINE, border_pt=1.5, rounded=True)
    add_rect(s10, 0.55, 1.22, 5.95, 0.72, PINE)
    add_textbox(s10, 0.78, 1.26, 5.5, 0.38, "Muhammad Umar Afzaal  (Roll No: 23F-3106)", font_size=16, bold=True, color=WHITE)
    add_textbox(s10, 0.78, 1.62, 5.5, 0.28, "Module 1 Lead: Opportunity CRUD, Requisition Governance & Auth Core", font_size=10.5, bold=True, color=MINT)
    add_bullets(s10, 0.78, 2.08, 5.5, 4.6, [
        ("Module 1 Full CRUD API (opportunities.js):", "Built GET, POST, PUT /api/opportunities/:id (with ownership/officer RBAC & SHA-256 digest refresh) and officer-only DELETE."),
        ("Module 1 UI & Governance:", "Built inline Edit & Revoke controls in PostOpportunityModule.jsx and Officer Requisition Governance table in OfficerDashboard.jsx."),
        ("Authentication & Session Core:", "Removed passwordless auto-login in App.jsx, added /api/auth/me startup validation and protected route guardrails for dashboard & post-job."),
        ("Server Security Hardening:", "Built POST /api/auth/logout with SQLite revoked_tokens JTI blacklist, 429 login rate limiter, CORS allowlist, and CSP headers."),
        ("Demo Segment (~5 mins):", "Presents Overview, Architecture, Login/Route Guardrail, Module 1 XSS/CRUD/Edit, and Logout JTI Revocation.")
    ], font_size=11, space_after=8)

    # Musa Card
    add_rect(s10, 6.83, 1.22, 5.95, 5.62, WHITE, border_color=EMERALD, border_pt=1.5, rounded=True)
    add_rect(s10, 6.83, 1.22, 5.95, 0.72, EMERALD)
    add_textbox(s10, 7.06, 1.26, 5.5, 0.38, "Musa Rehan  (Roll No: 23F-3093)", font_size=16, bold=True, color=WHITE)
    add_textbox(s10, 7.06, 1.62, 5.5, 0.28, "Module 2 Lead: Catalog, Applications, Disclosure & Academic Verifications", font_size=10.5, bold=True, color=MINT_SOFT)
    add_bullets(s10, 7.06, 2.08, 5.5, 4.6, [
        ("Module 2 End-to-End Integration:", "Wired BrowseOpportunitiesModule cards & Inspection Modal directly to ApplicationModal.jsx and POST /api/applications."),
        ("Prompt & File Screening (applications.js):", "Enforced prompt-injection scanner, anti-XSS checks, SAFE_FILENAME_REGEX, double-extension block, and 1 B – 2 MB size bounds."),
        ("Selective Disclosure & Student Portal:", "Connected StudentDashboard to live SQLite applications, withdrawal (DELETE), and persisted Contact-Unlock consent (PATCH /offer -> /accept)."),
        ("Verification Signing & IDOR Guards:", "Wired OfficerDashboard & AuditDrawer to live verifications (HMAC-SHA256 signing), company_vetting, and audit_logs; enforced horizontal IDOR 403 checks."),
        ("Demo Segment (~5 mins):", "Presents Student Portal RBAC 403, Module 2 XSS/Prompt/File tests, Officer Console Signing, Audit Drawer & Weaknesses/Retests.")
    ], font_size=11, space_after=8)

    # ==================== SLIDE 11: PHASE-BY-PHASE LIVE DEMO PLAN ====================
    s11 = prs.slides.add_slide(blank_layout)
    add_header(s11, "Live Demonstration Plan", "Phase-by-Phase 10-Minute Walkthrough Checklist", 11, time_hint="8:30 – 9:30 | Both")

    add_table_styled(s11, 0.55, 1.18, 7.35, 5.65, [
        ["Phase", "Screen / Action", "Security Proof Shown in DevTools / UI"],
        ["1. Guard", "Overview -> Click Post Opportunity logged out", "Auto-redirect to Sign In; sessionStorage has zero JWT"],
        ["2. Login", "Sign In as Student 1 (Umar) + Strength Meter", "10-round bcrypt, 429 limiter, /login response omits CNIC & hash"],
        ["3. M1 XSS", "Post Opportunity -> Test XSS -> 1-Click Fill -> Save & Edit", "400 block on <script>/<img onerror>; SHA-256 digest + PUT persisted"],
        ["4. RBAC", "Student Portal -> Click RBAC Sign Transcript button", "Real 403 Forbidden from backend -> AccessDeniedModal shown"],
        ["5. M2 Apply", "Browse Catalog -> Search XSS -> Apply (.exe, 7.5MB, Prompt, Valid PDF)", "XSS stripped; .exe/7.5MB/prompt blocked; valid PDF -> 201 Created"],
        ["6. Officer", "Switch Role (Dr. Tariq) -> Sign Transcript, Offer, Vet, Revoke, Audit", "Masked email until consent; HMAC signature; SQLite AuditDrawer"],
        ["7. Logout", "Click Logout + Run npm test (43/43 PASS)", "POST /logout blacklists JTI (401 replay); IDOR & SQLi verified"]
    ], [0.95, 3.05, 3.35], font_size=9.5)

    add_screenshot_box(s11, os.path.join("docs", "screenshots", "08_officer_console_signed_and_telemetry.png"),
                       8.10, 1.18, 4.68, 3.35, "Officer Console: HMAC Signature & Live Audit Telemetry")

    add_rect(s11, 8.10, 4.70, 4.68, 2.13, PINE, rounded=True)
    add_textbox(s11, 8.32, 4.82, 4.25, 0.30, "BEFORE YOU START THE DEMO", font_size=11, bold=True, color=MINT)
    add_bullets(s11, 8.32, 5.15, 4.25, 1.55, [
        "Open Browser DevTools (F12 -> Network) to prove real 401, 403, 400, 200 status codes.",
        "Confirm /api/health returns database: connected on live website.",
        "Keep npm test terminal output (43/43 PASSED) ready for IDOR & SQLi proof."
    ], font_size=10.2, color=WHITE, space_after=5)

    # ==================== SLIDE 12: CLOSING ====================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s12, PINE)
    add_rect(s12, 0, 0, 0.28, 7.5, EMERALD)

    add_textbox(s12, 0.9, 1.15, 11.4, 0.9, "Thank You — Ready for Live Demo & Q/A", font_size=36, bold=True, color=WHITE)
    add_textbox(s12, 0.9, 2.05, 11.2, 0.55, "SafeHire demonstrates defense-in-depth engineering across every layer: UI, API, Auth, Crypto, Files, and SQLite.",
                font_size=15, color=MINT)

    takeaways = [
        ("Zero Trust on Client Inputs", "Every boundary enforced on Express server + SQLite constraints (no silent catch fallbacks)."),
        ("Cryptographic Accountability", "HMAC-SHA256 transcript signing, SHA-256 opportunity digests, and immutable audit_logs."),
        ("Verified Testing Discipline", "6 real weaknesses found, patched, and verified across 43 automated security tests (0 failures).")
    ]
    for idx, (t_title, t_body) in enumerate(takeaways):
        y = 2.95 + idx * 0.98
        add_rect(s12, 0.9, y, 11.5, 0.80, PINE_LIGHT, border_color=EMERALD, border_pt=1.0, rounded=True)
        add_textbox(s12, 1.15, y + 0.08, 11.0, 0.30, t_title, font_size=13.5, bold=True, color=MINT)
        add_textbox(s12, 1.15, y + 0.40, 11.0, 0.32, t_body, font_size=11.5, color=WHITE)

    add_textbox(s12, 0.9, 6.15, 11.5, 0.70,
                "GitHub Repository: https://github.com/muhammadumarafzaal/safehire-secdev\nLive Frontend Showcase: https://safehire-secdev.vercel.app/  •  Local Full Stack: npm run server && npm run dev",
                font_size=12, bold=True, color=RGBColor(0xD8, 0xE6, 0xE1))

    prs.save(output_path)
    print(f"Successfully generated {output_path} ({len(prs.slides)} slides)")


if __name__ == "__main__":
    build_presentation()
