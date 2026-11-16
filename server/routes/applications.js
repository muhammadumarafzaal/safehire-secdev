/**
 * Development Activity 6 — Module 2 (Part A)
 * Lead Developer: Musa Rehan (23F-3093)
 * Module Name: Candidate Applications & Verification Subsystem
 *
 * Responsibilities:
 * - Student Application Ingestion & Storage
 * - Prompt Injection Interception & Input Sanitization
 * - File Metadata Validation (PDF/DOCX, 2MB limit)
 * - Safe Parameterized Database Interaction
 * - Role-Based Query Filtering (Students view own; Officers view all)
 */

const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * Prompt Injection Scanner (Untrusted Input Defense)
 */
function inspectForPromptInjection(text) {
  const lower = (text || '').toLowerCase();
  const patterns = [
    'ignore previous',
    'system prompt',
    'rate 100%',
    'disregard all',
    'bypass instructions',
    'override guidelines'
  ];

  for (const pattern of patterns) {
    if (lower.includes(pattern)) {
      return { detected: true, vector: pattern };
    }
  }
  return { detected: false };
}

/**
 * GET /api/applications
 * Retrieves applications (filtered by student role, or all for placement officer)
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let query;
    let params = [];

    if (req.user.role === 'student') {
      query = 'SELECT * FROM applications WHERE student_id = ? ORDER BY applied_at DESC';
      params = [req.user.id];
    } else {
      // Placement Officer or admin can view all candidate applications
      query = 'SELECT * FROM applications ORDER BY applied_at DESC';
    }

    const rows = await all(query, params);

    const applications = rows.map(r => ({
      id: r.id,
      jobId: r.job_id,
      jobTitle: r.job_title,
      company: r.company,
      studentId: r.student_id,
      studentName: r.student_name,
      studentEmail: r.student_email,
      rollNo: r.roll_no,
      notes: r.notes,
      resumeFileName: r.resume_file_name,
      resumeFileSize: r.resume_file_size,
      status: r.status,
      contactRevealed: Boolean(r.contact_revealed),
      appliedAt: r.applied_at
    }));

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/applications
 * Protected + Role Restricted: Only Students can submit internship applications
 */
router.post('/', authenticateToken, requireRole('student'), async (req, res, next) => {
  try {
    const { jobId, notes, resumeFileName, resumeFileSize } = req.body;

    // 1. Validate required fields
    if (!jobId) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'A valid target Job ID is required.'
      });
    }

    // Verify opportunity exists
    const job = await get('SELECT id, title, company FROM opportunities WHERE id = ?', [jobId]);
    if (!job) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Opportunity ${jobId} was not found.`
      });
    }

    // 2. Candidate Notes Validation
    if (!notes || typeof notes !== 'string' || notes.trim().length < 10 || notes.trim().length > 500) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Candidate pitch notes must be between 10 and 500 characters.'
      });
    }

    // 3. Untrusted Input Defense: Adversarial Prompt Injection Scanning
    const scan = inspectForPromptInjection(notes);
    if (scan.detected) {
      return res.status(400).json({
        error: 'Security Policy Violation',
        message: `Malicious prompt override instruction detected and blocked (pattern: "${scan.vector}").`
      });
    }

    // 4. File Validation (Task 3 compliance)
    if (resumeFileName) {
      const allowedExts = ['.pdf', '.docx'];
      const ext = resumeFileName.substring(resumeFileName.lastIndexOf('.')).toLowerCase();
      if (!allowedExts.includes(ext)) {
        return res.status(400).json({
          error: 'Invalid File Type',
          message: `Disallowed file extension "${ext}". Only .pdf and .docx documents are accepted.`
        });
      }

      if (resumeFileSize && (resumeFileSize > 2 * 1024 * 1024 || resumeFileSize <= 0)) {
        return res.status(400).json({
          error: 'File Size Exceeded',
          message: 'Attached resume exceeds the maximum permitted limit of 2.00 MB.'
        });
      }
    }

    const appId = `APP-${Math.floor(1000 + Math.random() * 9000)}`;

    // 5. Safe Parameterized SQL Insert
    await run(
      `INSERT INTO applications (
        id, job_id, job_title, company, student_id, student_name,
        student_email, roll_no, notes, resume_file_name, resume_file_size, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        appId,
        job.id,
        job.title,
        job.company,
        req.user.id,
        req.user.name,
        req.user.email,
        req.user.rollNo || '23F-3106',
        notes.trim(),
        resumeFileName || 'verified_transcript.pdf',
        resumeFileSize || 184320,
        'submitted'
      ]
    );

    // Record audit ledger event
    await run(
      `INSERT INTO audit_logs (block_hash, action, performed_by, role, target_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `0xAPP-${appId}`,
        'APPLICATION_SUBMITTED',
        req.user.name,
        req.user.role,
        appId,
        `Student submitted application for ${job.title} at ${job.company}`
      ]
    );

    return res.status(201).json({
      message: 'Application successfully recorded in database under Active Data Minimization.',
      data: {
        id: appId,
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        studentName: req.user.name,
        rollNo: req.user.rollNo,
        notes: notes.trim(),
        resumeFileName: resumeFileName || 'verified_transcript.pdf',
        status: 'submitted',
        appliedAt: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
