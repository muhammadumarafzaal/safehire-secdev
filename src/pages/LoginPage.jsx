import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle2, ShieldCheck, UserCheck, KeyRound, AlertCircle, Info, ShieldAlert } from 'lucide-react';
import StatusChip from '../components/StatusChip';
import { DEMO_USERS } from '../data/demoUsers';
import { api } from '../services/api';

export default function LoginPage({ setCurrentPage, setUser, addToast }) {
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'officer'
  const [email, setEmail] = useState(DEMO_USERS.student.email);
  const [password, setPassword] = useState(DEMO_USERS.student.password);
  const [showPassword, setShowPassword] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const roleDefinitions = {
    student: {
      roleKey: 'student',
      title: 'Role 1: Student Job Seeker',
      name: DEMO_USERS.student.name,
      email: DEMO_USERS.student.email,
      password: DEMO_USERS.student.password,
      rollNo: DEMO_USERS.student.rollNo,
      notice: 'Access verified degree badges, review anonymized job matches, and control contact disclosure via mutual consent.'
    },
    officer: {
      roleKey: 'officer',
      title: 'Role 2: University Placement Officer',
      name: DEMO_USERS.officer.name,
      email: DEMO_USERS.officer.email,
      password: DEMO_USERS.officer.password,
      officerId: DEMO_USERS.officer.officerId,
      notice: 'Review transcript verification queue, generate SHA-256 HMAC digital signatures, and audit employer registrations.'
    }
  };

  /**
   * Activity 5 — Task 5: Password Strength Checker Integration
   * Integrates pre-developed function checkPasswordStrength(password) from password_strength_helper.js
   */
  const evaluatePassword = (pass) => {
    if (typeof window !== 'undefined' && typeof window.checkPasswordStrength === 'function') {
      const result = window.checkPasswordStrength(pass);
      let color = 'var(--danger)';
      let width = '33%';

      if (result.level === 'Moderate') {
        color = 'var(--saffron)';
        width = '66%';
      } else if (result.level === 'Strong') {
        color = 'var(--emerald)';
        width = '100%';
      }

      return {
        level: result.level,
        score: result.score,
        maximumScore: result.maximumScore,
        message: result.message,
        checks: result.checks,
        color,
        width
      };
    }

    // Fallback if script is loading
    return {
      level: pass.length >= 8 ? 'Moderate' : 'Weak',
      score: pass.length >= 8 ? 3 : 1,
      maximumScore: 6,
      message: 'Evaluating password complexity...',
      checks: {},
      color: pass.length >= 8 ? 'var(--saffron)' : 'var(--danger)',
      width: pass.length >= 8 ? '66%' : '33%'
    };
  };

  const strength = evaluatePassword(password);

  const handleRoleTabChange = (roleKey) => {
    setSelectedRole(roleKey);
    setEmail(roleDefinitions[roleKey].email);
    setPassword(roleDefinitions[roleKey].password);
    setErrorMessage('');
    setValidationErrors({});
  };

  const handleQuickFillStudent = () => {
    setSelectedRole('student');
    setEmail(DEMO_USERS.student.email);
    setPassword(DEMO_USERS.student.password);
    setErrorMessage('');
    setValidationErrors({});
    addToast('Populated Demo Credentials for Role 1: Student Job Seeker.', 'info');
  };

  const handleQuickFillOfficer = () => {
    setSelectedRole('officer');
    setEmail(DEMO_USERS.officer.email);
    setPassword(DEMO_USERS.officer.password);
    setErrorMessage('');
    setValidationErrors({});
    addToast('Populated Demo Credentials for Role 2: Placement Officer.', 'info');
  };

  // Activity 5 Task 5: Interactive test triggers for evaluation
  const setTestPassword = (type) => {
    if (type === 'weak') {
      setPassword('test1');
      addToast('Applied Weak Test Password ("test1")', 'warning');
    } else if (type === 'moderate') {
      setPassword('Secret123');
      addToast('Applied Moderate Test Password ("Secret123")', 'info');
    } else if (type === 'strong') {
      setPassword('SafeHire#2026!Sec');
      addToast('Applied Strong Test Password ("SafeHire#2026!Sec")', 'success');
    }
  };

  /**
   * Activity 5 Task 1: Secure Input Validation & Trimming
   * Activity 6 Task 4: Backend Login with JWT issuance
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    const errors = {};

    // 1. Trim leading and trailing spaces (Task 1 requirement)
    const trimmedEmail = (email || '').trim();
    const trimmedPassword = (password || '').trim();

    // 2. Prevent submission of empty mandatory fields
    if (!trimmedEmail) {
      errors.email = 'Email address is a required mandatory field.';
    } else {
      // 3. Validate expected input formats (Email format regex)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        errors.email = 'Please provide a valid institutional email format (e.g., student@nu.edu.pk).';
      } else if (trimmedEmail.length > 100) {
        errors.email = 'Email address exceeds maximum permitted limit of 100 characters.';
      }
    }

    if (!trimmedPassword) {
      errors.password = 'Password is a required mandatory field.';
    } else if (trimmedPassword.length < 6) {
      // 4. Apply appropriate minimum and maximum character limits
      errors.password = 'Password must be at least 6 characters.';
    } else if (trimmedPassword.length > 128) {
      errors.password = 'Password exceeds maximum length limit of 128 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      addToast('Please resolve validation errors before submitting.', 'danger');
      return;
    }

    setValidationErrors({});
    setLoading(true);

    try {
      // Connect to Activity 6 Real Backend API
      const authResult = await api.login(trimmedEmail, trimmedPassword);

      setLoading(false);
      setUser(authResult.user);

      if (authResult.fallback) {
        addToast(`Authenticated as ${authResult.user.name} (${authResult.user.role}). [Classroom Mock Mode]`, 'info');
      } else {
        addToast(`Authenticated as ${authResult.user.name}. JWT Issued and Verified!`, 'success');
      }

      setCurrentPage('dashboard');
    } catch (err) {
      setLoading(false);
      const msg = err.message || 'Authentication Failed: Invalid email or password.';
      setErrorMessage(msg);
      addToast(msg, 'danger');
    }
  };

  return (
    <main style={{ padding: '48px 0 72px' }}>
      <div className="container" style={{ maxWidth: '540px' }}>
        
        {/* Card */}
        <div className="card-base" style={{ padding: '32px' }}>
          
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>SSD Activity 5 &amp; 6 Authentication</span>
              <StatusChip variant="mint">JWT Protected</StatusChip>
            </div>
            <h1 className="title-page" style={{ marginTop: '6px', marginBottom: '6px' }}>
              Sign in to SafeHire
            </h1>
            <p className="body-sm">
              Role-Based Access Control (RBAC). Passwords are validated using <span className="mono-meta">password_strength_helper.js</span> and authenticated via backend JWT.
            </p>
          </div>

          {/* Role Tabs */}
          <div style={{ marginBottom: '18px' }}>
            <label className="field-label">Select Demo Role to Test</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', backgroundColor: 'var(--surface-2)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)' }}>
              <button
                type="button"
                onClick={() => handleRoleTabChange('student')}
                style={{
                  backgroundColor: selectedRole === 'student' ? 'var(--surface)' : 'transparent',
                  color: selectedRole === 'student' ? 'var(--ink)' : 'var(--ink-muted)',
                  fontWeight: selectedRole === 'student' ? 600 : 500,
                  fontSize: 'var(--text-xs)',
                  padding: '10px 8px',
                  border: selectedRole === 'student' ? '1px solid var(--line)' : '1px solid transparent',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  transition: 'all var(--transition)',
                  textAlign: 'center'
                }}
              >
                Role 1: Student
              </button>

              <button
                type="button"
                onClick={() => handleRoleTabChange('officer')}
                style={{
                  backgroundColor: selectedRole === 'officer' ? 'var(--surface)' : 'transparent',
                  color: selectedRole === 'officer' ? 'var(--ink)' : 'var(--ink-muted)',
                  fontWeight: selectedRole === 'officer' ? 600 : 500,
                  fontSize: 'var(--text-xs)',
                  padding: '10px 8px',
                  border: selectedRole === 'officer' ? '1px solid var(--line)' : '1px solid transparent',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  transition: 'all var(--transition)',
                  textAlign: 'center'
                }}
              >
                Role 2: Placement Officer
              </button>
            </div>
          </div>

          {/* Role Context Notice */}
          <div style={{ backgroundColor: 'var(--surface-2)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)', marginBottom: '20px', fontSize: 'var(--text-xs)', color: 'var(--ink)' }}>
            <span style={{ fontWeight: 600 }}>{roleDefinitions[selectedRole].title}:</span> {roleDefinitions[selectedRole].notice}
          </div>

          {errorMessage && (
            <div style={{ backgroundColor: 'var(--danger-soft)', border: '1px solid rgba(194, 65, 59, 0.3)', color: '#821D18', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-xs)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Field 1: Email */}
            <div className="form-field">
              <label className="field-label" htmlFor="login-email">
                Institutional Email Address <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                type="email"
                id="login-email"
                className={`input-text ${validationErrors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationErrors.email) setValidationErrors(prev => ({ ...prev, email: null }));
                }}
                placeholder="Enter registered institutional email"
                required
                maxLength={100}
                style={{ borderColor: validationErrors.email ? 'var(--danger)' : undefined }}
              />
              {validationErrors.email && (
                <div style={{ color: 'var(--danger)', fontSize: 'var(--text-xs)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertCircle size={13} /> {validationErrors.email}
                </div>
              )}
            </div>

            {/* Field 2: Password with Task 5 Strength Checker */}
            <div className="form-field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="field-label" htmlFor="login-password" style={{ margin: 0 }}>
                  Password <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <span className="mono-meta" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                  password_strength_helper.js
                </span>
              </div>

              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  className="input-text"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationErrors.password) setValidationErrors(prev => ({ ...prev, password: null }));
                  }}
                  placeholder="Enter your password"
                  required
                  maxLength={128}
                  style={{ 
                    paddingRight: '40px',
                    borderColor: validationErrors.password ? 'var(--danger)' : undefined
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--ink-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex'
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>

              {validationErrors.password && (
                <div style={{ color: 'var(--danger)', fontSize: 'var(--text-xs)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertCircle size={13} /> {validationErrors.password}
                </div>
              )}

              {/* Activity 5 Task 5: Dynamic Password Strength & Feedback Box */}
              <div style={{ marginTop: '10px', padding: '10px 12px', backgroundColor: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--ink)' }}>
                    Evaluated Strength: <span style={{ color: strength.color }}>{strength.level}</span>
                  </span>
                  <span className="mono-meta" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                    Score: {strength.score} / {strength.maximumScore}
                  </span>
                </div>

                <div style={{ height: '5px', backgroundColor: 'var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: strength.width, height: '100%', backgroundColor: strength.color, transition: 'all 250ms ease-out' }} />
                </div>

                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', margin: '6px 0 0 0', lineHeight: 1.4 }}>
                  <Info size={12} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }} />
                  {strength.message}
                </p>

                {/* 1-Click Test Triggers for Evaluators */}
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed var(--line)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: 'var(--ink-muted)', fontWeight: 500 }}>Test Cases:</span>
                  <button
                    type="button"
                    onClick={() => setTestPassword('weak')}
                    style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '3px', fontSize: '10px', padding: '2px 6px', cursor: 'pointer', color: 'var(--danger)' }}
                  >
                    Weak (test1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestPassword('moderate')}
                    style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '3px', fontSize: '10px', padding: '2px 6px', cursor: 'pointer', color: 'var(--saffron)' }}
                  >
                    Moderate (Secret123)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestPassword('strong')}
                    style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '3px', fontSize: '10px', padding: '2px 6px', cursor: 'pointer', color: 'var(--emerald)' }}
                  >
                    Strong (SafeHire#2026!Sec)
                  </button>
                </div>
              </div>
            </div>

            {/* Privacy Checkbox */}
            <div style={{ marginTop: '16px', marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  style={{ marginTop: '2px', accentColor: 'var(--pine)' }}
                />
                <span>
                  Enforce data minimization. Keep personal contact details masked from recruiters until an interview offer is mutually agreed upon.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading ? 'Authenticating via Backend JWT...' : `Sign In as ${selectedRole === 'student' ? 'Student' : 'Placement Officer'}`}
            </button>
          </form>

          {/* Quick Demo Shortcuts for Evaluators */}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: '24px', paddingTop: '16px' }}>
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--ink)', marginBottom: '10px', textAlign: 'center' }}>
              1-Click Demo User Credentials:
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleQuickFillStudent}
                style={{ width: '100%', justifyContent: 'space-between', display: 'flex', alignItems: 'center' }}
              >
                <span>Role 1: Student (Muhammad Umar Afzaal)</span>
                <span className="mono-meta" style={{ fontSize: '11px', color: 'var(--emerald)' }}>23F-3106</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleQuickFillOfficer}
                style={{ width: '100%', justifyContent: 'space-between', display: 'flex', alignItems: 'center' }}
              >
                <span>Role 2: Officer (Dr. Tariq Mahmood)</span>
                <span className="mono-meta" style={{ fontSize: '11px', color: 'var(--pine)' }}>PO-FAST-092</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footnote */}
        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
          Stateless JWT &bull; Bcrypt Salted Hashing &bull; No passwords stored in browser storage
        </div>

      </div>
    </main>
  );
}
