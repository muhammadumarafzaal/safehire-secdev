import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_activity_5_pdf(output_filename="SafeHire_Activity_5_Submission_Report.pdf"):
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
    story.append(Paragraph("Secure Software Development (SSD) — Activity 5 (Updated Final Release)", title_style))
    story.append(Paragraph("Official Submission Report: Basic Secure Coding Implementation (Maps to Syllabus Item 6 in Activity 8 Part C)", subtitle_style))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=pine, spaceBefore=1, spaceAfter=4))

    meta_data = [
        [Paragraph("<b>Project:</b> SafeHire Recruitment Portal", body_style), Paragraph("<b>Institution:</b> FAST-NUCES, Lahore", body_style), Paragraph("<b>Environment:</b> React 18, Vite, Express, SQLite3", body_style)],
        [Paragraph("<b>Member 1:</b> Muhammad Umar Afzaal (23F-3106)", body_style), Paragraph("<b>Member 2:</b> Musa Rehan (23F-3093)", body_style), Paragraph("<b>Repository:</b> github.com/muhammadumarafzaal/safehire-secdev", mono_style)]
    ]
    t_meta = Table(meta_data, colWidths=[180, 170, 202])
    t_meta.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,-1), surface_2), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3), ('LEFTPADDING', (0,0), (-1,-1), 5), ('RIGHTPADDING', (0,0), (-1,-1), 5)]))
    story.append(t_meta)
    story.append(Spacer(1, 6))

    story.append(Paragraph("1. Secure Coding Tasks &amp; Final Hardening Summary", h1_style))
    tasks_table_data = [
        [Paragraph("<b>Task</b>", th_style), Paragraph("<b>Component</b>", th_style), Paragraph("<b>Final Hardened Implementation (Client + Server Parity)</b>", th_style), Paragraph("<b>Defense Standard</b>", th_style)],
        [Paragraph("<b>Task 1:</b> Input Validation", body_style), Paragraph("Post Opportunity, Application Modal, Login", body_style), Paragraph("Mandatory checks, <code>.trim()</code>, strict length bounds (Title 4-80, Company 2-60, Desc 20-1000, Notes 10-500), Fair-Stipend (30k-500k), CGPA (2.0-4.0), login rate limiter (429).", body_style), Paragraph("OWASP Validation<br/>Client+Server Parity", body_style)],
        [Paragraph("<b>Task 2:</b> XSS Prevention", body_style), Paragraph("Browse Catalog, Post Form, Application Modal", body_style), Paragraph("Zero <code>dangerouslySetInnerHTML</code>; React JSX escaping; <code>containsUnsafeHtml()</code> blocks <code>&lt;script&gt;</code>, <code>&lt;img onerror=&gt;</code>, <code>&lt;svg onload=&gt;</code>, and <code>javascript:</code> on all inputs.", body_style), Paragraph("Output Encoding<br/>HTML Rejection", body_style)],
        [Paragraph("<b>Task 3:</b> Secure File Validation", body_style), Paragraph("ApplicationModal &amp; <code>applications.js</code>", body_style), Paragraph("Strict single-extension regex for <code>.pdf</code>/<code>.docx</code>; blocks <code>.exe</code>, double extensions (<code>.exe.pdf</code>), path traversal (<code>..</code>), empty 0-byte files, and files &gt; 2.00 MB.", body_style), Paragraph("Strict Whitelist<br/>Edge-Case Hardened", body_style)],
        [Paragraph("<b>Task 4:</b> Sensitive Info Handling", body_style), Paragraph("<code>demoUsers.js</code>, <code>auth.js</code>, <code>App.jsx</code>", body_style), Paragraph("Removed plaintext passwords from <code>DEMO_USERS</code>; login clears password state; raw CNIC excluded from login/me JSON (owner-only <code>/api/auth/pii</code>); logout revokes JWT JTI server-side.", body_style), Paragraph("Data Minimization<br/>JTI Revocation", body_style)],
        [Paragraph("<b>Task 5:</b> Password Strength", body_style), Paragraph("<code>LoginPage.jsx</code> + Helper", body_style), Paragraph("Unmodified instructor <code>password_strength_helper.js</code> integrated via <code>window.checkPasswordStrength()</code> with live 0-6 bar and Weak/Moderate/Strong feedback.", body_style), Paragraph("NIST SP 800-63B<br/>Strength Feedback", body_style)]
    ]
    t_tasks = Table(tasks_table_data, colWidths=[85, 98, 274, 95])
    t_tasks.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,0), pine), ('TEXTCOLOR', (0,0), (-1,0), colors.white), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3), ('LEFTPADDING', (0,0), (-1,-1), 4), ('RIGHTPADDING', (0,0), (-1,-1), 4), ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2])]))
    story.append(t_tasks)
    story.append(Spacer(1, 6))

    story.append(Paragraph("2. Verified Security Test Cases (Client + Server)", h1_style))
    test_data = [
        [Paragraph("<b>ID</b>", th_style), Paragraph("<b>Control Tested</b>", th_style), Paragraph("<b>Test Input / Action</b>", th_style), Paragraph("<b>Expected &amp; Observed Outcome</b>", th_style), Paragraph("<b>Status</b>", th_style)],
        [Paragraph("<b>TC-01</b>", body_style), Paragraph("Input Bounds", body_style), Paragraph("Short title, stipend &lt; 30k, CGPA &gt; 4.0", body_style), Paragraph("Blocked on both client UI and backend API (400 Validation Failed).", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-02</b>", body_style), Paragraph("XSS / Event Handlers", body_style), Paragraph("<code>&lt;script&gt;</code> &amp; <code>&lt;img src=x onerror=alert(1)&gt;</code>", body_style), Paragraph("Form validation &amp; API block payload (400); zero script execution.", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-03</b>", body_style), Paragraph("File Extension &amp; Double-Ext", body_style), Paragraph("<code>malicious_installer.exe</code> &amp; <code>resume.exe.pdf</code>", body_style), Paragraph("Both blocked immediately in modal and rejected (400) by backend.", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-04</b>", body_style), Paragraph("File Size (0B &amp; &gt;2MB)", body_style), Paragraph("<code>empty.pdf</code> (0 B) &amp; <code>scan.pdf</code> (7.5 MB)", body_style), Paragraph("Both zero-byte and oversized payloads rejected (400).", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-05</b>", body_style), Paragraph("Password Strength", body_style), Paragraph("<code>test1</code>, <code>Secret123</code>, <code>SafeHire#2026!Sec</code>", body_style), Paragraph("Weak (1/6), Moderate (3-4/6), Strong (6/6) rendered live.", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))],
        [Paragraph("<b>TC-06</b>", body_style), Paragraph("Storage &amp; Logout Revoke", body_style), Paragraph("Inspect storage; Sign Out; replay JWT", body_style), Paragraph("Zero passwords in storage; replayed JWT rejected with 401 Unauthorized.", body_style), Paragraph("<b>PASS</b>", ParagraphStyle('P', parent=body_style, textColor=emerald, fontName='Helvetica-Bold'))]
    ]
    t_test = Table(test_data, colWidths=[38, 95, 145, 234, 40])
    t_test.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,0), pine), ('TEXTCOLOR', (0,0), (-1,0), colors.white), ('BOX', (0,0), (-1,-1), 0.5, line_color), ('INNERGRID', (0,0), (-1,-1), 0.5, line_color), ('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3), ('LEFTPADDING', (0,0), (-1,-1), 4), ('RIGHTPADDING', (0,0), (-1,-1), 4), ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, surface_2])]))
    story.append(t_test)
    story.append(Spacer(1, 10))
    story.append(Paragraph("<font color='#5B6B66' size='8'>SafeHire: Verified Credential &amp; Skill-Match Recruitment Portal &bull; FAST-NUCES &bull; Updated Activity 5 Report</font>", body_style))

    doc.build(story)
    print(f"Successfully generated {output_filename}")

if __name__ == '__main__':
    create_activity_5_pdf()
