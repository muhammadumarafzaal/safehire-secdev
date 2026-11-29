-- SafeHire SQLite Database Backup
-- Generated At: 2026-11-29T15:04:09.851Z
-- Includes full relational schema and seeded records

-- SafeHire SQLite Database Schema
-- Secure Software Development (SSD) — Semester Project (Activities 6 & Final Activity 8)
-- Group Members: Muhammad Umar Afzaal (23F-3106) & Musa Rehan (23F-3093)

PRAGMA foreign_keys = ON;

-- 1. Users Table (Authentication & RBAC Credentials)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'placement_officer')),
    role_label TEXT NOT NULL,
    roll_no TEXT,
    officer_id TEXT,
    university TEXT NOT NULL DEFAULT 'FAST-NUCES, Lahore',
    degree TEXT,
    cgpa REAL,
    phone TEXT,
    masked_phone TEXT,
    cnic TEXT,
    masked_cnic TEXT,
    signing_key_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Opportunities Table (Module 1 - Lead: Muhammad Umar Afzaal - 23F-3106)
CREATE TABLE IF NOT EXISTS opportunities (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('security', 'software', 'ai', 'devops')),
    mode TEXT NOT NULL CHECK(mode IN ('hybrid', 'remote', 'on-site')),
    location TEXT NOT NULL,
    stipend TEXT NOT NULL,
    stipend_amount INTEGER NOT NULL CHECK(stipend_amount >= 30000 AND stipend_amount <= 500000),
    min_cgpa REAL NOT NULL CHECK(min_cgpa >= 2.0 AND min_cgpa <= 4.0),
    match_score INTEGER DEFAULT 90,
    tags TEXT NOT NULL,
    description TEXT NOT NULL,
    audit_digest TEXT NOT NULL,
    audit_hash TEXT NOT NULL,
    posted_by TEXT NOT NULL,
    created_by_id TEXT,
    posted_at TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'closed', 'archived')),
    verified INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Applications Table (Module 2 - Lead: Musa Rehan - 23F-3093)
CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL,
    job_title TEXT NOT NULL,
    company TEXT NOT NULL,
    student_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    roll_no TEXT NOT NULL,
    notes TEXT NOT NULL,
    resume_file_name TEXT,
    resume_file_size INTEGER,
    status TEXT DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'interview_offered', 'accepted', 'rejected')),
    contact_revealed INTEGER DEFAULT 0,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(job_id) REFERENCES opportunities(id) ON DELETE CASCADE,
    FOREIGN KEY(student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Verifications Table (Module 2 - Lead: Musa Rehan - 23F-3093)
CREATE TABLE IF NOT EXISTS verifications (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    roll_no TEXT NOT NULL UNIQUE,
    degree TEXT NOT NULL,
    cgpa REAL NOT NULL,
    submitted_at TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'verified')),
    audit_hash TEXT,
    audit_id TEXT,
    signed_by TEXT,
    signed_at TEXT,
    academic_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Corporate Partner Vetting Table (Officer Console Persistence)
CREATE TABLE IF NOT EXISTS company_vetting (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK(status IN ('approved', 'pending_review', 'revoked')),
    internships INTEGER DEFAULT 1,
    sla_compliance TEXT NOT NULL,
    audit_digest TEXT NOT NULL,
    updated_by TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. Audit Ledger Log Table (Security & Immutable Auditing)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    block_hash TEXT NOT NULL,
    action TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    role TEXT NOT NULL,
    target_id TEXT,
    details TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. Revoked JWT Blacklist Table (Server-side Session Termination on Logout)
CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    revoked_at DATETIME DEFAULT CURRENT_TIMESTAMP
);


-- Data for table: users (3 rows)
INSERT OR REPLACE INTO users (id, name, email, password_hash, role, role_label, roll_no, officer_id, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic, signing_key_id, created_at) VALUES ('user-student-01', 'Muhammad Umar Afzaal', 'm.umar@nu.edu.pk', '$2b$10$mum9UpuN2wHgq4qTgMJxIe.e/0WQE9q/2ZBdXB8G3hb3PfXsVksJ6', 'student', 'Student Job Seeker', '23F-3106', NULL, 'FAST-NUCES, Lahore', 'BS Computer Science', 3.78, '+92 300 1234567', '+92 3•• ••• ••21', '35201-1234567-1', '35201-•••••••-7', NULL, '2026-11-29 15:04:08');
INSERT OR REPLACE INTO users (id, name, email, password_hash, role, role_label, roll_no, officer_id, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic, signing_key_id, created_at) VALUES ('user-student-02', 'Musa Rehan', 'm.musa@nu.edu.pk', '$2b$10$MZTXGAJNvRqgaVXQeABNuOVOux2FzN.4XcqWdRbkiHww6xxzM8rya', 'student', 'Student Job Seeker', '23F-3093', NULL, 'FAST-NUCES, Lahore', 'BS Computer Science', 3.82, '+92 321 7654321', '+92 3•• ••• ••21', '35202-9876543-3', '35202-•••••••-3', NULL, '2026-11-29 15:04:08');
INSERT OR REPLACE INTO users (id, name, email, password_hash, role, role_label, roll_no, officer_id, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic, signing_key_id, created_at) VALUES ('user-officer-01', 'Dr. Tariq Mahmood', 'placement.officer@nu.edu.pk', '$2b$10$V1iA.DTuzgeMRzaUdEBDbeg/4je.402IXVI1O83LDB3W9s3zsAwx6', 'placement_officer', 'Placement Officer', NULL, 'PO-FAST-092', 'FAST-NUCES, Lahore', NULL, NULL, '+92 42 111 128 128', '+92 42 ••• ••• •28', NULL, NULL, 'FAST-ED25519-2026', '2026-11-29 15:04:08');

-- Data for table: opportunities (6 rows)
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-01', 'Junior Cloud & AppSec Intern', 'Systems Limited', 'security', 'hybrid', 'Lahore (Hybrid)', 'PKR 55,000 / mo', 55000, 3, 94, '["OWASP","FastAPI","Docker","Penetration Testing"]', 'Assist application security engineering with API vulnerability testing and Semgrep SAST pipelines. Conduct automated fuzzing and threat surface analysis.', '0xSYS-8F12', 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069', 'Dr. Tariq Mahmood (Placement Office)', '2026-10-02', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-02', 'Full-Stack Developer Intern', 'Afiniti Pakistan', 'software', 'remote', 'Islamabad (Remote)', 'PKR 60,000 / mo', 60000, 3.2, 91, '["Python","FastAPI","React","PostgreSQL"]', 'Developing robust backend data pipelines with strict input validation, tokenized session management, and encrypted database connections.', '0xAFN-4B91', 'sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'Corporate Talent Team', '2026-10-03', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-03', 'AI Security & RAG Engineer Intern', 'Netsol Technologies', 'ai', 'on-site', 'Lahore (On-site)', 'PKR 65,000 / mo', 65000, 3.5, 88, '["LLM Security","Prompt Guard","LangChain","Python"]', 'Evaluating prompt injection defense sanitizers, structured schema validation filters, and enterprise AI safety guardrails for banking pipelines.', '0xNET-3C77', 'sha256:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'Netsol AI Research Lab', '2026-10-04', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-04', 'DevSecOps & CI/CD Pipeline Trainee', '10Pearls Pakistan', 'devops', 'hybrid', 'Karachi (Hybrid)', 'PKR 50,000 / mo', 50000, 3, 85, '["GitHub Actions","Docker","Trivy","Terraform"]', 'Automate security scanning in deployment pipelines, secret leakage prevention, static code analysis, and software bill of materials (SBOM) generation.', '0x10P-6E20', 'sha256:4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', 'DevSecOps Guild', '2026-10-05', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-05', 'Cyber Threat Intelligence Intern', 'Trillium Information Security', 'security', 'hybrid', 'Islamabad (Hybrid)', 'PKR 58,000 / mo', 58000, 3.3, 82, '["SIEM","MITRE ATT&CK","Network Forensics"]', 'Monitor threat intelligence feeds, analyze Indicators of Compromise (IoCs), and compile structured vulnerability reports adhering to ISO 27001.', '0xTRL-91D4', 'sha256:ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d', 'Security Operations Center', '2026-10-06', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');
INSERT OR REPLACE INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status, verified, created_at, created_by_id) VALUES ('JOB-06', 'Frontend UX Security Specialist', 'Careem Engineering', 'software', 'hybrid', 'Lahore (Hybrid)', 'PKR 70,000 / mo', 70000, 3.4, 79, '["TypeScript","CSP","Anti-XSS","React"]', 'Implement defense-in-depth UI architectures, robust Content Security Policy headers, DOMPurify sanitizer integrations, and secure cookie hygiene.', '0xCRM-11A8', 'sha256:8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'Careem Platform Security', '2026-10-07', 'active', 1, '2026-11-29 15:04:08', 'user-officer-01');

-- Data for table: applications (2 rows)
INSERT OR REPLACE INTO applications (id, job_id, job_title, company, student_id, student_name, student_email, roll_no, notes, resume_file_name, resume_file_size, status, contact_revealed, applied_at) VALUES ('APP-101', 'JOB-01', 'Junior Cloud & AppSec Intern', 'Systems Limited', 'user-student-01', 'Muhammad Umar Afzaal', 'm.umar@nu.edu.pk', '23F-3106', 'Applying with verified FAST-NUCES academic credentials. Familiar with OWASP Top 10.', 'Umar_Afzaal_Resume.pdf', 184320, 'interview_offered', 0, '2026-11-29 15:04:08');
INSERT OR REPLACE INTO applications (id, job_id, job_title, company, student_id, student_name, student_email, roll_no, notes, resume_file_name, resume_file_size, status, contact_revealed, applied_at) VALUES ('APP-102', 'JOB-02', 'Full-Stack Developer Intern', 'Afiniti Pakistan', 'user-student-02', 'Musa Rehan', 'm.musa@nu.edu.pk', '23F-3093', 'Experienced with secure FastAPI services, JWT authentication, and React interfaces.', 'Musa_Rehan_CV.pdf', 198400, 'submitted', 0, '2026-11-29 15:04:08');

-- Data for table: verifications (4 rows)
INSERT OR REPLACE INTO verifications (id, student_name, roll_no, degree, cgpa, submitted_at, status, audit_hash, audit_id, signed_by, signed_at, academic_notes, created_at) VALUES ('REQ-3093', 'Musa Rehan', '23F-3093', 'BS Computer Science', 3.82, '2026-10-04 14:15 PKT', 'pending', NULL, NULL, NULL, NULL, 'Completed SSD & Cryptography electives. Official transcript uploaded from academic portal.', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO verifications (id, student_name, roll_no, degree, cgpa, submitted_at, status, audit_hash, audit_id, signed_by, signed_at, academic_notes, created_at) VALUES ('REQ-3112', 'Ayesha Khan', '23F-3112', 'BS Software Engineering', 3.65, '2026-10-04 16:30 PKT', 'pending', NULL, NULL, NULL, NULL, 'Dean honor list recipient. Transcripts verified with examination controller.', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO verifications (id, student_name, roll_no, degree, cgpa, submitted_at, status, audit_hash, audit_id, signed_by, signed_at, academic_notes, created_at) VALUES ('REQ-3045', 'Bilawal Siddiqui', '23F-3045', 'BS Data Science', 3.71, '2026-10-05 09:20 PKT', 'pending', NULL, NULL, NULL, NULL, 'Advanced Machine Learning and Database Systems completed.', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO verifications (id, student_name, roll_no, degree, cgpa, submitted_at, status, audit_hash, audit_id, signed_by, signed_at, academic_notes, created_at) VALUES ('REQ-3106', 'Muhammad Umar Afzaal', '23F-3106', 'BS Computer Science', 3.78, '2026-09-30 16:40 PKT', 'verified', 'sha256:8f3ac829910debe7432b49b924523bfd8c02e1b93f18a29e4726e643bb2a013c', '0x8F22A', 'Dr. Tariq Mahmood (PO-FAST-092)', '2026-10-01 10:00 PKT', 'Institutional transcript cryptographically verified and anchored on immutable ledger.', '2026-11-29 15:04:08');

-- Data for table: company_vetting (5 rows)
INSERT OR REPLACE INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by, updated_at) VALUES ('COMP-01', 'Systems Limited', 'Enterprise Cloud & Cybersecurity', 'approved', 2, '100%', '0xSYS-77A1', 'Dr. Tariq Mahmood', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by, updated_at) VALUES ('COMP-02', 'Careem Engineering', 'Super-App Infrastructure & AppSec', 'approved', 1, '98%', '0xCRM-9942', 'Dr. Tariq Mahmood', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by, updated_at) VALUES ('COMP-03', 'Afiniti Pakistan', 'AI Behavioral Telemetry & Backend', 'approved', 1, '96%', '0xAFN-108C', 'Dr. Tariq Mahmood', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by, updated_at) VALUES ('COMP-04', 'Netsol Technologies', 'FinTech & LLM Security Operations', 'approved', 1, '100%', '0xNET-55F3', 'Dr. Tariq Mahmood', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by, updated_at) VALUES ('COMP-05', 'Apex Data Labs (Unvetted)', 'Third-party recruitment contractor', 'pending_review', 1, 'Under Review', '0xAPX-UNVET', 'System Intake', '2026-11-29 15:04:08');

-- Data for table: audit_logs (4 rows)
INSERT OR REPLACE INTO audit_logs (id, block_hash, action, performed_by, role, target_id, details, timestamp) VALUES (140, '0x8F22A', 'TRANSCRIPT_CRYPTOGRAPHICALLY_SIGNED', 'Dr. Tariq Mahmood', 'placement_officer', 'REQ-3106', 'Signed transcript for Muhammad Umar Afzaal (23F-3106)', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO audit_logs (id, block_hash, action, performed_by, role, target_id, details, timestamp) VALUES (141, '0xDM-MASK-001', 'DATA_MINIMIZATION_MASK_ENFORCED', 'SafeHire Security Guardrail', 'system', 'APP-101', 'Candidate contact PII masked pending mutual consent', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO audit_logs (id, block_hash, action, performed_by, role, target_id, details, timestamp) VALUES (142, '0xRBAC-RULE-07', 'RBAC_POLICY_INITIALIZED', 'System Policy Guardrail', 'system', 'POLICY-RBAC', 'Separation of Duties active across Student and Placement Officer endpoints', '2026-11-29 15:04:08');
INSERT OR REPLACE INTO audit_logs (id, block_hash, action, performed_by, role, target_id, details, timestamp) VALUES (143, '0xINJ-GUARD-01', 'PROMPT_INJECTION_DEFENSE_ARMED', 'AST Tokenizer Guardrail', 'system', 'MOD-APPS', 'Untrusted input defense scanner armed on candidate pitch fields', '2026-11-29 15:04:09');
