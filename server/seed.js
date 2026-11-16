const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'safehire.db');

const db = new sqlite3.Database(DB_PATH);

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

async function seed() {
  console.log('--- Initializing SafeHire Database Schema & Seeding ---');

  // Create tables
  await run(`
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
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS opportunities (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('security', 'software', 'ai', 'devops')),
      mode TEXT NOT NULL CHECK(mode IN ('hybrid', 'remote', 'on-site')),
      location TEXT NOT NULL,
      stipend TEXT NOT NULL,
      stipend_amount INTEGER NOT NULL,
      min_cgpa REAL NOT NULL,
      match_score INTEGER DEFAULT 90,
      tags TEXT NOT NULL,
      description TEXT NOT NULL,
      audit_digest TEXT NOT NULL,
      audit_hash TEXT NOT NULL,
      posted_by TEXT NOT NULL,
      posted_at TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      verified INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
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
      status TEXT DEFAULT 'submitted',
      contact_revealed INTEGER DEFAULT 0,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(job_id) REFERENCES opportunities(id) ON DELETE CASCADE,
      FOREIGN KEY(student_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS verifications (
      id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      roll_no TEXT NOT NULL UNIQUE,
      degree TEXT NOT NULL,
      cgpa REAL NOT NULL,
      submitted_at TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      audit_hash TEXT,
      audit_id TEXT,
      signed_by TEXT,
      signed_at TEXT,
      academic_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      block_hash TEXT NOT NULL,
      action TEXT NOT NULL,
      performed_by TEXT NOT NULL,
      role TEXT NOT NULL,
      target_id TEXT,
      details TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Clear existing demo data to ensure pristine state
  await run('DELETE FROM users');
  await run('DELETE FROM opportunities');
  await run('DELETE FROM verifications');
  await run('DELETE FROM applications');

  // 1. Seed Users with secure bcrypt hashes (Task 4 requirement)
  const studentSalt = bcrypt.genSaltSync(10);
  const studentHash = bcrypt.hashSync('SafeHire#2026!Sec', studentSalt);

  const officerSalt = bcrypt.genSaltSync(10);
  const officerHash = bcrypt.hashSync('Officer#2026!Safe', officerSalt);

  await run(
    `INSERT INTO users (id, name, email, password_hash, role, role_label, roll_no, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'user-student-01',
      'Muhammad Umar Afzaal',
      'm.umar@nu.edu.pk',
      studentHash,
      'student',
      'Student Job Seeker',
      '23F-3106',
      'FAST-NUCES, Lahore',
      'BS Computer Science',
      3.78,
      '+92 300 1234567',
      '+92 3•• ••• ••21',
      '35201-1234567-1',
      '35201-•••••••-7'
    ]
  );

  await run(
    `INSERT INTO users (id, name, email, password_hash, role, role_label, officer_id, university, phone, masked_phone, signing_key_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'user-officer-01',
      'Dr. Tariq Mahmood',
      'placement.officer@nu.edu.pk',
      officerHash,
      'placement_officer',
      'Placement Officer',
      'PO-FAST-092',
      'FAST-NUCES, Lahore',
      '+92 42 111 128 128',
      '+92 42 ••• ••• •28',
      'FAST-ED25519-2026'
    ]
  );
  console.log('✓ Users table seeded with bcrypt-hashed credentials.');

  // 2. Seed Opportunities (Module 1 - Muhammad Umar Afzaal)
  const seedJobs = [
    {
      id: 'JOB-01',
      title: 'Junior Cloud & AppSec Intern',
      company: 'Systems Limited',
      category: 'security',
      mode: 'hybrid',
      location: 'Lahore (Hybrid)',
      stipend: 'PKR 55,000 / mo',
      stipend_amount: 55000,
      min_cgpa: 3.0,
      match_score: 94,
      tags: JSON.stringify(['OWASP', 'FastAPI', 'Docker', 'Penetration Testing']),
      description: 'Assist application security engineering with API vulnerability testing and Semgrep SAST pipelines. Conduct automated fuzzing and threat surface analysis.',
      audit_digest: '0xSYS-8F12',
      audit_hash: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
      posted_by: 'Dr. Tariq Mahmood (Placement Office)',
      posted_at: '2026-10-02',
      status: 'active'
    },
    {
      id: 'JOB-02',
      title: 'Full-Stack Developer Intern',
      company: 'Afiniti Pakistan',
      category: 'software',
      mode: 'remote',
      location: 'Islamabad (Remote)',
      stipend: 'PKR 60,000 / mo',
      stipend_amount: 60000,
      min_cgpa: 3.2,
      match_score: 91,
      tags: JSON.stringify(['Python', 'FastAPI', 'React', 'PostgreSQL']),
      description: 'Developing robust backend data pipelines with strict input validation, tokenized session management, and encrypted database connections.',
      audit_digest: '0xAFN-4B91',
      audit_hash: 'sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      posted_by: 'Corporate Talent Team',
      posted_at: '2026-10-03',
      status: 'active'
    },
    {
      id: 'JOB-03',
      title: 'AI Security & RAG Engineer Intern',
      company: 'Netsol Technologies',
      category: 'ai',
      mode: 'on-site',
      location: 'Lahore (On-site)',
      stipend: 'PKR 65,000 / mo',
      stipend_amount: 65000,
      min_cgpa: 3.5,
      match_score: 88,
      tags: JSON.stringify(['LLM Security', 'Prompt Guard', 'LangChain', 'Python']),
      description: 'Evaluating prompt injection defense sanitizers, structured schema validation filters, and enterprise AI safety guardrails for banking pipelines.',
      audit_digest: '0xNET-3C77',
      audit_hash: 'sha256:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      posted_by: 'Netsol AI Research Lab',
      posted_at: '2026-10-04',
      status: 'active'
    },
    {
      id: 'JOB-04',
      title: 'DevSecOps & CI/CD Pipeline Trainee',
      company: '10Pearls Pakistan',
      category: 'devops',
      mode: 'hybrid',
      location: 'Karachi (Hybrid)',
      stipend: 'PKR 50,000 / mo',
      stipend_amount: 50000,
      min_cgpa: 3.0,
      match_score: 85,
      tags: JSON.stringify(['GitHub Actions', 'Docker', 'Trivy', 'Terraform']),
      description: 'Automate security scanning in deployment pipelines, secret leakage prevention, static code analysis, and software bill of materials (SBOM) generation.',
      audit_digest: '0x10P-6E20',
      audit_hash: 'sha256:4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
      posted_by: 'DevSecOps Guild',
      posted_at: '2026-10-05',
      status: 'active'
    },
    {
      id: 'JOB-05',
      title: 'Cyber Threat Intelligence Intern',
      company: 'Trillium Information Security',
      category: 'security',
      mode: 'hybrid',
      location: 'Islamabad (Hybrid)',
      stipend: 'PKR 58,000 / mo',
      stipend_amount: 58000,
      min_cgpa: 3.3,
      match_score: 82,
      tags: JSON.stringify(['SIEM', 'MITRE ATT&CK', 'Network Forensics']),
      description: 'Monitor threat intelligence feeds, analyze Indicators of Compromise (IoCs), and compile structured vulnerability reports adhering to ISO 27001.',
      audit_digest: '0xTRL-91D4',
      audit_hash: 'sha256:ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
      posted_by: 'Security Operations Center',
      posted_at: '2026-10-06',
      status: 'active'
    },
    {
      id: 'JOB-06',
      title: 'Frontend UX Security Specialist',
      company: 'Careem Engineering',
      category: 'software',
      mode: 'hybrid',
      location: 'Lahore (Hybrid)',
      stipend: 'PKR 70,000 / mo',
      stipend_amount: 70000,
      min_cgpa: 3.4,
      match_score: 79,
      tags: JSON.stringify(['TypeScript', 'CSP', 'Anti-XSS', 'React']),
      description: 'Implement defense-in-depth UI architectures, robust Content Security Policy headers, DOMPurify sanitizer integrations, and secure cookie hygiene.',
      audit_digest: '0xCRM-11A8',
      audit_hash: 'sha256:8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
      posted_by: 'Careem Platform Security',
      posted_at: '2026-10-07',
      status: 'active'
    }
  ];

  for (const j of seedJobs) {
    await run(
      `INSERT INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, posted_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        j.id, j.title, j.company, j.category, j.mode, j.location, j.stipend, j.stipend_amount,
        j.min_cgpa, j.match_score, j.tags, j.description, j.audit_digest, j.audit_hash,
        j.posted_by, j.posted_at, j.status
      ]
    );
  }
  console.log(`✓ Opportunities table seeded with ${seedJobs.length} verified listings.`);

  // 3. Seed Verifications Queue (Module 2 - Musa Rehan)
  const seedVerifications = [
    {
      id: 'REQ-3093',
      student_name: 'Musa Rehan',
      roll_no: '23F-3093',
      degree: 'BS Computer Science',
      cgpa: 3.82,
      submitted_at: '2026-10-04 14:15 PKT',
      status: 'pending',
      audit_hash: null,
      audit_id: null,
      signed_by: null,
      signed_at: null,
      academic_notes: 'Completed SSD & Cryptography electives. Official transcript uploaded from academic portal.'
    },
    {
      id: 'REQ-3112',
      student_name: 'Ayesha Khan',
      roll_no: '23F-3112',
      degree: 'BS Software Engineering',
      cgpa: 3.65,
      submitted_at: '2026-10-04 16:30 PKT',
      status: 'pending',
      audit_hash: null,
      audit_id: null,
      signed_by: null,
      signed_at: null,
      academic_notes: 'Dean honor list recipient. Transcripts verified with examination controller.'
    },
    {
      id: 'REQ-3045',
      student_name: 'Bilawal Siddiqui',
      roll_no: '23F-3045',
      degree: 'BS Data Science',
      cgpa: 3.71,
      submitted_at: '2026-10-05 09:20 PKT',
      status: 'pending',
      audit_hash: null,
      audit_id: null,
      signed_by: null,
      signed_at: null,
      academic_notes: 'Advanced Machine Learning and Database Systems completed.'
    },
    {
      id: 'REQ-3106',
      student_name: 'Muhammad Umar Afzaal',
      roll_no: '23F-3106',
      degree: 'BS Computer Science',
      cgpa: 3.78,
      submitted_at: '2026-09-30 16:40 PKT',
      status: 'verified',
      audit_hash: 'sha256:8f3ac829910debe7432b49b924523bfd8c02e1b93f18a29e4726e643bb2a013c',
      audit_id: '0x8F22A',
      signed_by: 'Dr. Tariq Mahmood (PO-FAST-092)',
      signed_at: '2026-10-01 10:00 PKT',
      academic_notes: 'Institutional transcript cryptographically verified and anchored on immutable ledger.'
    }
  ];

  for (const v of seedVerifications) {
    await run(
      `INSERT INTO verifications (id, student_name, roll_no, degree, cgpa, submitted_at, status, audit_hash, audit_id, signed_by, signed_at, academic_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        v.id, v.student_name, v.roll_no, v.degree, v.cgpa, v.submitted_at,
        v.status, v.audit_hash, v.audit_id, v.signed_by, v.signed_at, v.academic_notes
      ]
    );
  }
  console.log(`✓ Verifications table seeded with ${seedVerifications.length} student records.`);

  // 4. Seed initial applications (Module 2)
  await run(
    `INSERT INTO applications (id, job_id, job_title, company, student_id, student_name, student_email, roll_no, notes, resume_file_name, resume_file_size, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'APP-101',
      'JOB-01',
      'Junior Cloud & AppSec Intern',
      'Systems Limited',
      'user-student-01',
      'Muhammad Umar Afzaal',
      'm.umar@nu.edu.pk',
      '23F-3106',
      'Applying with verified FAST-NUCES academic credentials. Familiar with OWASP Top 10.',
      'Umar_Afzaal_Resume.pdf',
      184320,
      'submitted'
    ]
  );
  console.log('✓ Applications table seeded with initial candidate application.');

  console.log('--- Database Initialization & Seeding Complete ---');
}

seed().then(() => {
  db.close();
}).catch(err => {
  console.error('Seeding error:', err);
  db.close();
});
