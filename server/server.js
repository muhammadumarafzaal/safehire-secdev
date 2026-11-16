/**
 * SafeHire Backend Server
 * Secure Software Development (SSD) — Semester Project Activity 6
 * Group Members:
 * 1. Muhammad Umar Afzaal (23F-3106) — Module 1 Lead
 * 2. Musa Rehan (23F-3093) — Module 2 Lead
 *
 * Core Security Architecture:
 * - JWT-based stateless authentication with 24h validity
 * - Salted bcrypt password hashing (10 rounds)
 * - Strict Role-Based Access Control (RBAC) & Separation of Duties
 * - Safe Parameterized SQL queries against SQLite (Anti-SQLi)
 * - Defense-in-depth XSS sanitization and prompt injection interception
 * - Production-safe error handling without stack trace or technical leakage
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { get } = require('./db');

const authRoutes = require('./routes/auth');
const opportunityRoutes = require('./routes/opportunities');
const applicationRoutes = require('./routes/applications');
const verificationRoutes = require('./routes/verifications');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Cross-Origin Resource Sharing (CORS) Configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 2. Request Parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 3. Security Headers (Defense-in-Depth)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 4. API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/verifications', verificationRoutes);

// 5. System Health & Telemetry Endpoint
app.get('/api/health', async (req, res) => {
  try {
    const dbCheck = await get('SELECT 1 as alive');
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: dbCheck?.alive === 1 ? 'connected' : 'degraded',
      modules: {
        module1: 'Opportunity Posting & Requisition (Muhammad Umar Afzaal - 23F-3106)',
        module2: 'Applications & Verification (Musa Rehan - 23F-3093)'
      },
      securityControls: [
        'JWT Bearer Authentication',
        'Salted Bcrypt Password Hashing',
        'Role-Based Access Control (RBAC)',
        'Parameterized SQL Injection Immunity',
        'Prompt Injection Scanner',
        'Safe Error Masking'
      ]
    });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', error: 'Database check failed.' });
  }
});

// 6. Safe Production Error Handler (Task 5: Avoid exposing sensitive technical information)
app.use((err, req, res, next) => {
  // Log detailed error internally for operators
  console.error('[SERVER ERROR]', err.message);

  // Return generic sanitized message to clients
  const statusCode = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(statusCode).json({
    error: err.name || 'Server Error',
    message: statusCode === 500 ? 'An internal server error occurred. Please contact the system administrator.' : err.message
  });
});

// Start Server if executed directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🛡️  SafeHire Secure Backend Running on port ${PORT}`);
    console.log(`🌐  Local Endpoint: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
}

module.exports = app;
