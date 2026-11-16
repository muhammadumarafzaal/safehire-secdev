const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get } = require('../db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

/**
 * POST /api/auth/login
 * Verifies credentials, compares salted bcrypt hashes, and issues signed JWT
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Server-Side Input Validation (Task 5 requirement)
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'A valid email address is required.'
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Password must be at least 6 characters.'
      });
    }

    // Safe Parameterized Query (SQL Injection Defense)
    const normalizedEmail = email.trim().toLowerCase();
    const user = await get('SELECT * FROM users WHERE LOWER(email) = ?', [normalizedEmail]);

    if (!user) {
      // Uniform generic response to prevent user enumeration
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid email or password credentials.'
      });
    }

    // Cryptographic Password Verification
    const passwordValid = bcrypt.compareSync(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid email or password credentials.'
      });
    }

    // Generate Signed JWT Token (Task 4 requirement)
    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      roleLabel: user.role_label,
      rollNo: user.roll_no,
      officerId: user.officer_id
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, {
      expiresIn: '24h',
      algorithm: 'HS256'
    });

    // Sanitized user profile without password_hash (Data Minimization)
    const safeUserProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role_label,
      roleKey: user.role,
      rollNo: user.roll_no,
      officerId: user.officer_id,
      university: user.university,
      degree: user.degree,
      cgpa: user.cgpa,
      phone: user.phone,
      maskedPhone: user.masked_phone,
      cnic: user.cnic,
      maskedCnic: user.masked_cnic,
      signingKeyId: user.signing_key_id
    };

    return res.status(200).json({
      message: 'Authentication successful. JWT generated.',
      token,
      user: safeUserProfile
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Protected endpoint to retrieve authenticated user profile
 */
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const safeUserProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role_label,
      roleKey: user.role,
      rollNo: user.roll_no,
      officerId: user.officer_id,
      university: user.university,
      degree: user.degree,
      cgpa: user.cgpa,
      phone: user.phone,
      maskedPhone: user.masked_phone,
      cnic: user.cnic,
      maskedCnic: user.masked_cnic,
      signingKeyId: user.signing_key_id
    };

    return res.status(200).json({ user: safeUserProfile });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
