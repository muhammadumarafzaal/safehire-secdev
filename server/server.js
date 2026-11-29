/**
 * SafeHire Backend Server
 * Secure Software Development (SSD) — Semester Project (Activities 6 & Final Activity 8)
 * Group Members:
 * 1. Muhammad Umar Afzaal (23F-3106) — Module 1 Lead
 * 2. Musa Rehan (23F-3093) — Module 2 Lead
 */

const express = require('express');
const cors = require('cors');
const { get } = require('./db');

const authRoutes = require('./routes/auth');
const opportunityRoutes = require('./routes/opportunities');
const applicationRoutes = require('./routes/applications');
const verificationRoutes = require('./routes/verifications');
const companyRoutes = require('./routes/companies');
const auditLogRoutes = require('./routes/auditLogs');

const app = express();
const PORT = process.env.PORT || 5000;

const ALLOWED_ORIGINS = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://safehire-secdev.vercel.app',
  'https://muhammadumarafzaal.github.io',
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(s => s.trim()) : [])
]);

// 1. Restricted Cross-Origin Resource Sharing (CORS) Configuration
app.use(cors({
  origin(origin, callback) {
    if (!origin || ALLOWED_ORIGINS.has(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not permitted by CORS policy'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 2. Request Parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 3. Defense-in-Depth Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 4. API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/verifications', verificationRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/audit-logs', auditLogRoutes);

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
        module2: 'Applications, Selective Disclosure & Verification (Musa Rehan - 23F-3093)'
      },
      securityControls: [
        'JWT Bearer Authentication with JTI Revocation Blacklist',
        'Login Brute-Force Rate Limiting',
        'Salted Bcrypt Password Hashing (10 rounds)',
        'Role-Based Access Control (RBAC) & IDOR Ownership Guards',
        'Parameterized SQL Injection Immunity',
        'Prompt Injection Scanner & Strict File Validation',
        'Safe Error Masking'
      ]
    });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', error: 'Database check failed.' });
  }
});

// 6. Safe Production Error Handler (Masks internal stack traces & SQL errors)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Malformed JSON request payload.'
    });
  }

  if (err && err.message === 'Origin not permitted by CORS policy') {
    return res.status(403).json({
      error: 'CORS Blocked',
      message: 'Origin not permitted by server security policy.'
    });
  }

  console.error('[SERVER ERROR]', err.message);

  const statusCode = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(statusCode).json({
    error: statusCode === 500 ? 'Server Error' : (err.name || 'Request Error'),
    message: statusCode === 500
      ? 'An internal server error occurred. Please contact the system administrator.'
      : err.message
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🛡️  SafeHire Secure Backend Running on port ${PORT}`);
    console.log(`🌐  Local Endpoint: http://localhost:${PORT}/api/health`);
    console.log('====================================================');
  });
}

module.exports = app;
