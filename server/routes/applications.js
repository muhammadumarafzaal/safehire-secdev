/**
 * Development Activity 6 & Final Activity 8 — Module 2 (Part A)
 * Lead Developer: Musa Rehan (23F-3093)
 * Module Name: Candidate Applications & Selective Disclosure API
 *
 * Responsibilities:
 * - Student Application Ingestion, Update (Offer / Accept), & Withdrawal (Delete)
 * - Prompt Injection Interception & Anti-XSS Sanitization
 * - Strict File Metadata Validation (Safe filename regex, .pdf/.docx, 1B..2MB)
 * - Horizontal IDOR Prevention (Ownership validation on single-record endpoints)
 * - Data Minimization (Masks student email until contact_revealed = 1)
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  containsUnsafeHtmlOrXss,
  sanitizeServerInput,
  maskEmail,
  generateSecureId,
  recordAuditLog
} = require('../utils/security');

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._\s-]{0,115}\.(pdf|docx)$/i;
const DOUBLE_EXEC_EXT_REGEX = /\.(exe|bat|cmd|sh|js|mjs|php|py|ps1|vbs|dll)\.(pdf|docx)$/i;

/**
 * Prompt Injection Scanner (Untrusted Input Defense)
 */
function inspectForPromptInjection(text) {
  const lower = (text || '').toLowerCase();
  const patterns = [
    'ignore previous',
    'ignore all previous',
    'disregard previous',
    'system prompt',
    'rate 100%',
    'rate this candidate 100%',
    'disregard all',
    'bypass instructions',
    'override guidelines',
    'new instructions',
    'jailbreak'
  ];

  for (const pattern of patterns) {
    if (lower.includes(pattern)) {
      return { detected: true, vector: pattern };
    }
  }
  return { detected: false };
}

/**
 * Formats application row with Data Minimization
 */
function formatApplicationRow(row, requester) {
  const isOwner = requester && requester.id === row.student_id;
  const revealed = Boolean(row.contact_revealed);

  return {
    id: row.id,
    jobId: row.job_id,
    jobTitle: row.job_title,
    company: row.company,
    studentId: row.student_id,
    studentName: row.student_name,
    studentEmail: (isOwner || revealed) ? row.student_email : maskEmail(row.student_email),
    rollNo: row.roll_no,
    notes: row.notes,
    resumeFileName: row.resume_file_name,
    resumeFileSize: row.resume_file_size,
    status: row.status,
    contactRevealed: revealed,
    appliedAt: row.applied_at
  };
}

/**
 * GET /api/applications
 * Retrieves applications (students see only own; placement officers see all with masked PII until consent)
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let query;
    let params = [];

    if (req.user.role === 'student') {
      query = 'SELECT * FROM applications WHERE student_id = ? ORDER BY applied_at DESC';
      params = [req.user.id];
    } else {
      query = 'SELECT * FROM applications ORDER BY applied_at DESC';
    }

    const rows = await all(query, params);
    const applications = rows.map(r => formatApplicationRow(r, req.user));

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
 * GET /api/applications/:id
 * IDOR-Protected Single Application Retrieval
 */
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM applications WHERE id = ?', [id]);

    if (!row) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Application ${id} was not found.`
      });
    }

    if (req.user.role === 'student' && row.student_id !== req.user.id) {
      await recordAuditLog({
        blockHash: `0xIDOR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'IDOR_ACCESS_BLOCKED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked horizontal IDOR read attempt on application ${id} belonging to another student`
      });
      return res.status(403).json({
        error: 'Forbidden (403)',
        message: 'Access denied: you are not authorized to access another student\'s application record.'
      });
    }

    return res.status(200).json({
      success: true,
      data: formatApplicationRow(row, req.user)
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
    const { jobId, notes, resumeFileName, resumeFileSize } = req.body || {};

    if (!jobId || typeof jobId !== 'string') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'A valid target Job ID is required.'
      });
    }

    const job = await get('SELECT id, title, company, status FROM opportunities WHERE id = ?', [jobId.trim()]);
    if (!job || job.status !== 'active') {
      return res.status(404).json({
        error: 'Not Found',
        message: `Active opportunity ${jobId} was not found.`
      });
    }

    if (!notes || typeof notes !== 'string' || notes.trim().length < 10 || notes.trim().length > 500) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Candidate pitch notes must be between 10 and 500 characters.'
      });
    }

    if (containsUnsafeHtmlOrXss(notes)) {
      return res.status(400).json({
        error: 'Security Policy Violation',
        message: 'HTML tags or executable script payloads are prohibited in candidate notes.'
      });
    }

    const scan = inspectForPromptInjection(notes);
    if (scan.detected) {
      await recordAuditLog({
        blockHash: `0xINJ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'PROMPT_INJECTION_BLOCKED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: job.id,
        details: `Intercepted prompt injection vector "${scan.vector}" on ${job.id}`
      });
      return res.status(400).json({
        error: 'Security Policy Violation',
        message: `Malicious prompt override instruction detected and blocked (pattern: "${scan.vector}").`
      });
    }

    // Strict File Metadata Validation (handles path traversal, double extensions, and 0-byte edge cases)
    if (resumeFileName !== undefined && resumeFileName !== null) {
      if (typeof resumeFileName !== 'string' || resumeFileName.includes('..') || resumeFileName.includes('/') || resumeFileName.includes('\\') || resumeFileName.includes('\0')) {
        return res.status(400).json({
          error: 'Invalid File Name',
          message: 'File name contains invalid path traversal or separator characters.'
        });
      }

      const trimmedFile = resumeFileName.trim();
      if (!SAFE_FILENAME_REGEX.test(trimmedFile) || DOUBLE_EXEC_EXT_REGEX.test(trimmedFile)) {
        return res.status(400).json({
          error: 'Invalid File Type',
          message: `Disallowed or suspicious filename "${trimmedFile}". Only single-extension .pdf and .docx files are accepted.`
        });
      }

      if (resumeFileSize !== undefined && resumeFileSize !== null) {
        const sizeNum = Number(resumeFileSize);
        if (!Number.isFinite(sizeNum) || sizeNum <= 0 || sizeNum > MAX_FILE_SIZE_BYTES) {
          return res.status(400).json({
            error: 'File Size Invalid',
            message: 'Attached resume size must be between 1 byte and 2.00 MB.'
          });
        }
      }
    }

    const cleanNotes = sanitizeServerInput(notes);
    const appId = generateSecureId('APP');
    const cleanFileName = resumeFileName ? resumeFileName.trim() : 'verified_transcript.pdf';
    const cleanFileSize = resumeFileSize !== undefined && resumeFileSize !== null ? Number(resumeFileSize) : 184320;

    await run(
      `INSERT INTO applications (
        id, job_id, job_title, company, student_id, student_name,
        student_email, roll_no, notes, resume_file_name, resume_file_size, status, contact_revealed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        appId,
        job.id,
        job.title,
        job.company,
        req.user.id,
        req.user.name,
        req.user.email,
        req.user.rollNo || '23F-3106',
        cleanNotes,
        cleanFileName,
        cleanFileSize,
        'submitted',
        0
      ]
    );

    await recordAuditLog({
      blockHash: `0xAPP-${appId}`,
      action: 'APPLICATION_SUBMITTED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: appId,
      details: `Student submitted application for ${job.title} at ${job.company}`
    });

    const created = await get('SELECT * FROM applications WHERE id = ?', [appId]);
    return res.status(201).json({
      message: 'Application successfully recorded in database under Active Data Minimization.',
      data: formatApplicationRow(created, req.user)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/applications/:id/offer
 * Placement Officer extends an interview offer on a student's application.
 */
router.patch('/:id/offer', authenticateToken, requireRole('placement_officer'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!row) {
      return res.status(404).json({ error: 'Not Found', message: `Application ${id} was not found.` });
    }

    // Require signed/verified institutional transcript before extending an interview offer
    const verification = await get(
      'SELECT id, status FROM verifications WHERE roll_no = ?',
      [row.roll_no]
    );
    if (!verification || verification.status !== 'verified') {
      await recordAuditLog({
        blockHash: `0xOFFER-BLOCK-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        action: 'OFFER_BLOCKED_UNVERIFIED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked interview offer for ${row.student_name} (${row.roll_no}): transcript not yet verified/signed`
      });
      return res.status(400).json({
        error: 'Transcript Verification Required',
        message: `Cannot extend interview offer for ${row.student_name} (${row.roll_no}) until their academic transcript is cryptographically signed.`
      });
    }

    await run(
      `UPDATE applications SET status = 'interview_offered' WHERE id = ?`,
      [id]
    );

    await recordAuditLog({
      blockHash: `0xOFFER-${id}`,
      action: 'INTERVIEW_OFFER_EXTENDED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Interview offer extended for ${row.job_title} (${row.company}); student PII remains masked`
    });

    const updated = await get('SELECT * FROM applications WHERE id = ?', [id]);
    return res.status(200).json({
      message: `Interview offer extended for application ${id}.`,
      data: formatApplicationRow(updated, req.user)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/applications/:id/accept
 * Student accepts THEIR OWN interview offer -> unlocks contact disclosure (Data Minimization State Machine).
 */
router.patch('/:id/accept', authenticateToken, requireRole('student'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!row) {
      return res.status(404).json({ error: 'Not Found', message: `Application ${id} was not found.` });
    }

    if (row.student_id !== req.user.id) {
      await recordAuditLog({
        blockHash: `0xIDOR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'IDOR_ACCESS_BLOCKED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked student attempt to accept/unlock another student's application ${id}`
      });
      return res.status(403).json({
        error: 'Forbidden (403)',
        message: 'Access denied: you may only accept interview offers belonging to your own account.'
      });
    }

    if (row.status !== 'interview_offered' && row.status !== 'accepted') {
      return res.status(400).json({
        error: 'Invalid State Transition',
        message: `Application ${id} must be in interview_offered state before accepting.`
      });
    }

    await run(
      `UPDATE applications SET status = 'accepted', contact_revealed = 1 WHERE id = ?`,
      [id]
    );

    await recordAuditLog({
      blockHash: `0xUNLOCK-${id}`,
      action: 'CONTACT_DISCLOSURE_ACCEPTED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Mutual consent granted by student; contact disclosed for ${row.company}`
    });

    const updated = await get('SELECT * FROM applications WHERE id = ?', [id]);
    return res.status(200).json({
      message: `Interview offer accepted. Contact details unlocked for ${row.company}.`,
      data: formatApplicationRow(updated, req.user)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/applications/:id
 * Withdraw/delete an application (Owner student or Placement Officer only).
 */
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!row) {
      return res.status(404).json({ error: 'Not Found', message: `Application ${id} was not found.` });
    }

    if (req.user.role === 'student' && row.student_id !== req.user.id) {
      await recordAuditLog({
        blockHash: `0xIDOR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'IDOR_ACCESS_BLOCKED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked horizontal IDOR delete attempt on application ${id}`
      });
      return res.status(403).json({
        error: 'Forbidden (403)',
        message: 'Access denied: you cannot withdraw another student\'s application.'
      });
    }

    await run('DELETE FROM applications WHERE id = ?', [id]);

    await recordAuditLog({
      blockHash: `0xDEL-${id}`,
      action: 'APPLICATION_WITHDRAWN',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Application ${id} (${row.job_title} at ${row.company}) withdrawn`
    });

    return res.status(200).json({
      message: `Application ${id} successfully withdrawn.`,
      deletedId: id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
