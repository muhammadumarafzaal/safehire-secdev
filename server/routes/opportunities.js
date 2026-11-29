/**
 * Development Activity 6 & Final Activity 8 — Module 1
 * Lead Developer: Muhammad Umar Afzaal (23F-3106)
 * Module Name: Opportunity Posting & Requisition Management API
 *
 * Responsibilities:
 * - Server-side Requisition Ingestion & Parameterized SQL Persistence
 * - Strict Input Validation & Defense-in-Depth Anti-XSS Sanitization
 * - Cryptographic SHA-256 Verification Digest Generation
 * - Full CRUD: Filtered Retrieval, Creation, Update (PUT), and Role-Restricted Revocation (DELETE)
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  sanitizeServerInput,
  containsUnsafeHtmlOrXss,
  generateSecureId,
  recordAuditLog
} = require('../utils/security');

const VALID_CATEGORIES = ['security', 'software', 'ai', 'devops'];
const VALID_MODES = ['hybrid', 'remote', 'on-site'];
const VALID_STATUSES = ['active', 'closed', 'archived'];

/**
 * Generates cryptographic SHA-256 digest
 */
function generateDigest(title, company) {
  const seed = `${title}:${company}:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`;
  const sha256 = crypto.createHash('sha256').update(seed).digest('hex');
  const shortId = sha256.substring(0, 4).toUpperCase();
  return {
    auditDigest: `0xVER-${shortId}`,
    auditHash: `sha256:${sha256}`
  };
}

/**
 * Maps DB row to API response object
 */
function formatOpportunityRow(row) {
  let parsedTags = [];
  try {
    parsedTags = JSON.parse(row.tags || '[]');
  } catch {
    parsedTags = [];
  }

  return {
    id: row.id,
    title: row.title,
    company: row.company,
    category: row.category,
    mode: row.mode,
    location: row.location,
    stipend: row.stipend,
    stipendAmount: row.stipend_amount,
    minCgpa: row.min_cgpa,
    matchScore: row.match_score,
    tags: parsedTags,
    description: row.description,
    auditDigest: row.audit_digest,
    auditHash: row.audit_hash,
    postedBy: row.posted_by,
    createdById: row.created_by_id,
    postedAt: row.posted_at,
    status: row.status,
    verified: Boolean(row.verified)
  };
}

/**
 * Shared validation for POST and PUT opportunity payloads
 */
function validateOpportunityPayload(body) {
  const { title, company, category, mode, stipendAmount, minCgpa, tags, description, status } = body || {};
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim().length < 4 || title.trim().length > 80) {
    errors.title = 'Job title is required and must be between 4 and 80 characters.';
  } else if (containsUnsafeHtmlOrXss(title)) {
    errors.title = 'Job title contains prohibited HTML or script content.';
  }

  if (!company || typeof company !== 'string' || company.trim().length < 2 || company.trim().length > 60) {
    errors.company = 'Company name is required (2-60 characters).';
  } else if (containsUnsafeHtmlOrXss(company)) {
    errors.company = 'Company name contains prohibited HTML or script content.';
  }

  if (!category || !VALID_CATEGORIES.includes(category)) {
    errors.category = `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`;
  }

  if (!mode || !VALID_MODES.includes(mode)) {
    errors.mode = `Invalid mode. Must be one of: ${VALID_MODES.join(', ')}`;
  }

  const stipendNum = Number(stipendAmount);
  if (stipendAmount === '' || stipendAmount === null || stipendAmount === undefined || !Number.isFinite(stipendNum) || stipendNum < 30000 || stipendNum > 500000) {
    errors.stipendAmount = 'Stipend must be between PKR 30,000 and PKR 500,000 under Fair-Stipend SLA.';
  }

  const cgpaNum = Number(minCgpa);
  if (minCgpa === '' || minCgpa === null || minCgpa === undefined || !Number.isFinite(cgpaNum) || cgpaNum < 2.0 || cgpaNum > 4.0) {
    errors.minCgpa = 'Minimum CGPA cutoff must be between 2.00 and 4.00.';
  }

  if (!description || typeof description !== 'string' || description.trim().length < 20 || description.trim().length > 1000) {
    errors.description = 'Description is required and must be between 20 and 1000 characters.';
  } else if (containsUnsafeHtmlOrXss(description)) {
    errors.description = 'HTML tags, event handlers, and script payloads are strictly prohibited.';
  }

  let parsedTags = [];
  if (Array.isArray(tags)) {
    if (tags.join(',').length > 100) {
      errors.tags = 'Tags exceed maximum allowed limit of 100 characters.';
    } else if (tags.some(t => containsUnsafeHtmlOrXss(String(t)))) {
      errors.tags = 'Skill tags contain prohibited HTML or script characters.';
    }
    parsedTags = tags.map(t => sanitizeServerInput(String(t))).filter(Boolean);
  } else if (typeof tags === 'string') {
    if (tags.trim().length < 2 || tags.trim().length > 100) {
      errors.tags = 'Skill tags must be between 2 and 100 characters.';
    } else if (containsUnsafeHtmlOrXss(tags)) {
      errors.tags = 'Skill tags contain prohibited HTML or script characters.';
    }
    parsedTags = tags.split(',').map(t => sanitizeServerInput(t)).filter(Boolean);
  } else {
    errors.tags = 'At least one skill tag is required.';
  }

  if (!errors.tags && parsedTags.length === 0) {
    errors.tags = 'At least one valid skill tag is required.';
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.status = `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title: sanitizeServerInput(title),
      company: sanitizeServerInput(company),
      category,
      mode,
      stipendNum: Math.round(stipendNum),
      cgpaNum: Number(cgpaNum.toFixed(2)),
      parsedTags,
      description: sanitizeServerInput(description),
      status: status || 'active'
    }
  };
}

/**
 * GET /api/opportunities
 * Public/Authenticated: Retrieves opportunities with optional parameterized filtering
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, mode, search, includeClosed } = req.query;

    let query = 'SELECT * FROM opportunities WHERE 1=1';
    const params = [];

    if (includeClosed !== 'true') {
      query += " AND status = 'active'";
    }

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (mode && mode !== 'all') {
      query += ' AND mode = ?';
      params.push(mode);
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const sanitizedTerm = sanitizeServerInput(search.substring(0, 50));
      query += ' AND (LOWER(title) LIKE ? OR LOWER(company) LIKE ? OR LOWER(tags) LIKE ?)';
      const wildcard = `%${sanitizedTerm.toLowerCase()}%`;
      params.push(wildcard, wildcard, wildcard);
    }

    query += ' ORDER BY created_at DESC';

    const rows = await all(query, params);
    const opportunities = rows.map(formatOpportunityRow);

    return res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunities
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/opportunities/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM opportunities WHERE id = ?', [id]);

    if (!row) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Opportunity with ID ${id} was not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: formatOpportunityRow(row)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/opportunities
 * Protected: Submit a new verified opportunity (Module 1 - Muhammad Umar Afzaal)
 */
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const check = validateOpportunityPayload(req.body);
    if (!check.isValid) {
      return res.status(400).json({
        error: 'Validation Failed',
        message: 'The submitted opportunity data failed server-side security validation.',
        errors: check.errors
      });
    }

    const { title, company, category, mode, stipendNum, cgpaNum, parsedTags, description } = check.sanitized;
    const { auditDigest, auditHash } = generateDigest(title, company);

    const newId = generateSecureId('JOB');
    const location = mode === 'remote' ? 'Remote (Pakistan)' : `Lahore (${mode.charAt(0).toUpperCase() + mode.slice(1)})`;
    const stipendFormatted = `PKR ${stipendNum.toLocaleString()} / mo`;
    const postedBy = `${req.user.name} (${req.user.roleLabel || req.user.role})`;
    const postedAt = new Date().toISOString().split('T')[0];

    await run(
      `INSERT INTO opportunities (
        id, title, company, category, mode, location, stipend, stipend_amount,
        min_cgpa, match_score, tags, description, audit_digest, audit_hash,
        posted_by, created_by_id, posted_at, status, verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId, title, company, category, mode, location,
        stipendFormatted, stipendNum, cgpaNum, 92, JSON.stringify(parsedTags),
        description, auditDigest, auditHash, postedBy, req.user.id, postedAt, 'active', 1
      ]
    );

    await recordAuditLog({
      blockHash: auditHash,
      action: 'OPPORTUNITY_CREATED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: newId,
      details: `New verified requisition published: ${title} at ${company}`
    });

    const created = await get('SELECT * FROM opportunities WHERE id = ?', [newId]);
    return res.status(201).json({
      message: 'Opportunity successfully created, verified, and anchored into database.',
      data: formatOpportunityRow(created)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/opportunities/:id
 * Protected + Role Restricted: Placement Officers (or creator) can update requisition details/status.
 */
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await get('SELECT * FROM opportunities WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Opportunity ${id} does not exist.`
      });
    }

    // RBAC & Ownership Enforcement
    const isOfficer = req.user.role === 'placement_officer';
    const isCreator = existing.created_by_id && existing.created_by_id === req.user.id;
    if (!isOfficer && !isCreator) {
      await recordAuditLog({
        blockHash: `0xRBAC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'AUTHZ_POLICY_REJECTION',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked unauthorized update attempt on opportunity ${id}`
      });
      return res.status(403).json({
        error: 'Forbidden (403)',
        message: 'Only Placement Officers or the original creator may modify this opportunity.'
      });
    }

    const mergedBody = {
      title: req.body.title !== undefined ? req.body.title : existing.title,
      company: req.body.company !== undefined ? req.body.company : existing.company,
      category: req.body.category !== undefined ? req.body.category : existing.category,
      mode: req.body.mode !== undefined ? req.body.mode : existing.mode,
      stipendAmount: req.body.stipendAmount !== undefined ? req.body.stipendAmount : existing.stipend_amount,
      minCgpa: req.body.minCgpa !== undefined ? req.body.minCgpa : existing.min_cgpa,
      tags: req.body.tags !== undefined ? req.body.tags : JSON.parse(existing.tags || '[]'),
      description: req.body.description !== undefined ? req.body.description : existing.description,
      status: req.body.status !== undefined ? req.body.status : existing.status
    };

    const check = validateOpportunityPayload(mergedBody);
    if (!check.isValid) {
      return res.status(400).json({
        error: 'Validation Failed',
        message: 'Updated opportunity fields failed server-side validation.',
        errors: check.errors
      });
    }

    const { title, company, category, mode, stipendNum, cgpaNum, parsedTags, description, status } = check.sanitized;
    const { auditDigest, auditHash } = generateDigest(title, company);
    const location = mode === 'remote' ? 'Remote (Pakistan)' : `Lahore (${mode.charAt(0).toUpperCase() + mode.slice(1)})`;
    const stipendFormatted = `PKR ${stipendNum.toLocaleString()} / mo`;

    await run(
      `UPDATE opportunities
       SET title = ?, company = ?, category = ?, mode = ?, location = ?,
           stipend = ?, stipend_amount = ?, min_cgpa = ?, tags = ?, description = ?,
           status = ?, audit_digest = ?, audit_hash = ?
       WHERE id = ?`,
      [
        title, company, category, mode, location,
        stipendFormatted, stipendNum, cgpaNum, JSON.stringify(parsedTags), description,
        status, auditDigest, auditHash, id
      ]
    );

    await recordAuditLog({
      blockHash: auditHash,
      action: 'OPPORTUNITY_UPDATED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Updated requisition ${title} (${status})`
    });

    const updated = await get('SELECT * FROM opportunities WHERE id = ?', [id]);
    return res.status(200).json({
      message: `Opportunity ${id} updated and re-signed successfully.`,
      data: formatOpportunityRow(updated)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/opportunities/:id
 * Protected + Role Restricted: Only Placement Officers can delete or revoke job listings
 */
router.delete('/:id', authenticateToken, requireRole('placement_officer'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await get('SELECT id, title FROM opportunities WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Opportunity ${id} does not exist.`
      });
    }

    await run('DELETE FROM opportunities WHERE id = ?', [id]);

    await recordAuditLog({
      blockHash: `0xREVOKE-${id}`,
      action: 'OPPORTUNITY_REVOKED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Placement officer revoked opportunity ${existing.title}`
    });

    return res.status(200).json({
      message: `Opportunity ${id} successfully removed from active listings.`,
      deletedId: id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
