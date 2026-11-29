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
