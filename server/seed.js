const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'safehire.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const db = new sqlite3.Database(DB_PATH);

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const exec = (sql) => new Promise((resolve, reject) => {
  db.exec(sql, (err) => {
    if (err) reject(err);
    else resolve();
  });
});

async function seed() {
  console.log('--- Initializing SafeHire Database Schema & Seeding ---');

  await run('PRAGMA foreign_keys = ON');

  // Ensure new schema columns/tables apply cleanly even on existing DB files
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  await exec(schemaSql);

  // Add created_by_id column if upgrading from an older safehire.db
  try {
    await run('ALTER TABLE opportunities ADD COLUMN created_by_id TEXT');
  } catch (e) {
    // Column already exists
  }

  // Clear existing demo data to ensure pristine deterministic state
  await run('DELETE FROM revoked_tokens');
  await run('DELETE FROM audit_logs');
  await run('DELETE FROM applications');
  await run('DELETE FROM verifications');
  await run('DELETE FROM company_vetting');
  await run('DELETE FROM opportunities');
  await run('DELETE FROM users');

  // 1. Seed Users with secure bcrypt hashes (10 salt rounds)
  const student1Hash = bcrypt.hashSync('SafeHire#2026!Sec', bcrypt.genSaltSync(10));
  const student2Hash = bcrypt.hashSync('MusaHire#2026!Sec', bcrypt.genSaltSync(10));
  const officerHash = bcrypt.hashSync('Officer#2026!Safe', bcrypt.genSaltSync(10));

  await run(
    `INSERT INTO users (id, name, email, password_hash, role, role_label, roll_no, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'user-student-01',
      'Muhammad Umar Afzaal',
      'm.umar@nu.edu.pk',
      student1Hash,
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

  // Second student account for horizontal IDOR & multi-user verification testing
  await run(
    `INSERT INTO users (id, name, email, password_hash, role, role_label, roll_no, university, degree, cgpa, phone, masked_phone, cnic, masked_cnic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'user-student-02',
      'Musa Rehan',
      'm.musa@nu.edu.pk',
      student2Hash,
      'student',
      'Student Job Seeker',
      '23F-3093',
      'FAST-NUCES, Lahore',
      'BS Computer Science',
      3.82,
      '+92 321 7654321',
      '+92 3•• ••• ••21',
      '35202-9876543-3',
      '35202-•••••••-3'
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
  console.log('✓ Users table seeded with 3 bcrypt-hashed accounts (2 Students + 1 Placement Officer).');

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
      created_by_id: 'user-officer-01',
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
      created_by_id: 'user-officer-01',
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
      created_by_id: 'user-officer-01',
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
      created_by_id: 'user-officer-01',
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
      created_by_id: 'user-officer-01',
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
      created_by_id: 'user-officer-01',
      posted_at: '2026-10-07',
      status: 'active'
    }
  ];

  for (const j of seedJobs) {
    await run(
      `INSERT INTO opportunities (id, title, company, category, mode, location, stipend, stipend_amount, min_cgpa, match_score, tags, description, audit_digest, audit_hash, posted_by, created_by_id, posted_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        j.id, j.title, j.company, j.category, j.mode, j.location, j.stipend, j.stipend_amount,
        j.min_cgpa, j.match_score, j.tags, j.description, j.audit_digest, j.audit_hash,
        j.posted_by, j.created_by_id, j.posted_at, j.status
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

  // 4. Seed Applications (Module 2) — APP-101 in interview_offered for Umar, APP-102 for Musa
  await run(
    `INSERT INTO applications (id, job_id, job_title, company, student_id, student_name, student_email, roll_no, notes, resume_file_name, resume_file_size, status, contact_revealed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      'interview_offered',
      0
    ]
  );

  await run(
    `INSERT INTO applications (id, job_id, job_title, company, student_id, student_name, student_email, roll_no, notes, resume_file_name, resume_file_size, status, contact_revealed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'APP-102',
      'JOB-02',
      'Full-Stack Developer Intern',
      'Afiniti Pakistan',
      'user-student-02',
      'Musa Rehan',
      'm.musa@nu.edu.pk',
      '23F-3093',
      'Experienced with secure FastAPI services, JWT authentication, and React interfaces.',
      'Musa_Rehan_CV.pdf',
      198400,
      'submitted',
      0
    ]
  );
  console.log('✓ Applications table seeded with 2 multi-student records.');

  // 5. Seed Corporate Partner Vetting
  const seedCompanies = [
    ['COMP-01', 'Systems Limited', 'Enterprise Cloud & Cybersecurity', 'approved', 2, '100%', '0xSYS-77A1', 'Dr. Tariq Mahmood'],
    ['COMP-02', 'Careem Engineering', 'Super-App Infrastructure & AppSec', 'approved', 1, '98%', '0xCRM-9942', 'Dr. Tariq Mahmood'],
    ['COMP-03', 'Afiniti Pakistan', 'AI Behavioral Telemetry & Backend', 'approved', 1, '96%', '0xAFN-108C', 'Dr. Tariq Mahmood'],
    ['COMP-04', 'Netsol Technologies', 'FinTech & LLM Security Operations', 'approved', 1, '100%', '0xNET-55F3', 'Dr. Tariq Mahmood'],
    ['COMP-05', 'Apex Data Labs (Unvetted)', 'Third-party recruitment contractor', 'pending_review', 1, 'Under Review', '0xAPX-UNVET', 'System Intake']
  ];
  for (const c of seedCompanies) {
    await run(
      `INSERT INTO company_vetting (id, name, domain, status, internships, sla_compliance, audit_digest, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }
  console.log(`✓ Company vetting table seeded with ${seedCompanies.length} corporate partners.`);

  // 6. Seed Immutable Security Audit Ledger
  const seedLogs = [
    ['0x8F22A', 'TRANSCRIPT_CRYPTOGRAPHICALLY_SIGNED', 'Dr. Tariq Mahmood', 'placement_officer', 'REQ-3106', 'Signed transcript for Muhammad Umar Afzaal (23F-3106)'],
    ['0xDM-MASK-001', 'DATA_MINIMIZATION_MASK_ENFORCED', 'SafeHire Security Guardrail', 'system', 'APP-101', 'Candidate contact PII masked pending mutual consent'],
    ['0xRBAC-RULE-07', 'RBAC_POLICY_INITIALIZED', 'System Policy Guardrail', 'system', 'POLICY-RBAC', 'Separation of Duties active across Student and Placement Officer endpoints'],
    ['0xINJ-GUARD-01', 'PROMPT_INJECTION_DEFENSE_ARMED', 'AST Tokenizer Guardrail', 'system', 'MOD-APPS', 'Untrusted input defense scanner armed on candidate pitch fields']
  ];
  for (const l of seedLogs) {
    await run(
      `INSERT INTO audit_logs (block_hash, action, performed_by, role, target_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      l
    );
  }
  console.log(`✓ Audit logs table seeded with ${seedLogs.length} initial telemetry blocks.`);

  console.log('--- Database Initialization & Seeding Complete ---');
}

seed().then(() => {
  db.close();
}).catch(err => {
  console.error('Seeding error:', err);
  db.close();
  process.exit(1);
});
