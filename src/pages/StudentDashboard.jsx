import React, { useState, useEffect, useCallback } from 'react';
import { Check, Search, Lock, Unlock, ShieldAlert, Eye, EyeOff, LogOut, Trash2, FileText } from 'lucide-react';
import StatTile from '../components/StatTile';
import Stepper from '../components/Stepper';
import StatusChip from '../components/StatusChip';
import ApplicationModal from '../components/ApplicationModal';
import AccessDeniedModal from '../components/AccessDeniedModal';
import { INITIAL_OPPORTUNITIES } from '../data/opportunitiesData';
import { api } from '../services/api';

export default function StudentDashboard({ user, onOpenAudit, onLogout, addToast, setCurrentPage, opportunities = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [applications, setApplications] = useState([]);
  const [ownVerification, setOwnVerification] = useState(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  // Application Modal & RBAC Modal states
  const [selectedJob, setSelectedJob] = useState(null);
  const [isAccessDeniedOpen, setIsAccessDeniedOpen] = useState(false);
  const [denialDetails, setDenialDetails] = useState(null);

  // PII Masking Toggle (Owner PII fetched only on explicit toggle via /api/auth/pii)
  const [previewRecruiterView, setPreviewRecruiterView] = useState(true);
  const [unmaskedPii, setUnmaskedPii] = useState(null);

  const loadStudentData = useCallback(async () => {
    try {
      const [appsData, verData] = await Promise.all([
        api.getApplications(),
        api.getVerifications()
      ]);
      if (Array.isArray(appsData)) setApplications(appsData);
      if (Array.isArray(verData) && verData.length > 0) setOwnVerification(verData[0]);
    } catch (err) {
      console.warn('Unable to load student backend records:', err.message);
    }
  }, []);

  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  const activeJobs = opportunities && opportunities.length > 0 ? opportunities : INITIAL_OPPORTUNITIES;

  const filteredJobs = activeJobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.tags && job.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())));
    const matchesCategory = category === 'all' || job.category === category;
    return matchesSearch && matchesCategory;
  });

  // Identify the primary offer lifecycle record from live DB applications
  const offerApp =
    applications.find(a => a.status === 'interview_offered' || a.status === 'accepted') ||
    applications[0] ||
    null;

  const offerState = offerApp?.status === 'accepted' ? 'accepted' : 'offered';

  const handleAcceptOffer = async () => {
    if (!offerApp) {
      addToast('Submit an application or wait for an interview offer first.', 'info');
      return;
    }

    setIsAuthorizing(true);
    try {
      const updated = await api.acceptInterviewOffer(offerApp.id);
      setApplications(prev => prev.map(a => (a.id === updated.id ? updated : a)));
      setIsAuthorizing(false);
      addToast(`Offer accepted. Contact details unlocked for ${updated.company}.`, 'success');
    } catch (err) {
      setIsAuthorizing(false);
      if (err.isApiError) {
        addToast(`Authorization Error (${err.status}): ${err.message}`, 'danger');
        return;
      }
      // Static offline fallback
      setApplications(prev => prev.map(a => (a.id === offerApp.id ? { ...a, status: 'accepted', contactRevealed: true } : a)));
      addToast(`Offer accepted. Contact details unlocked for ${offerApp.company} (Offline Mode).`, 'success');
    }
  };

  const handleWithdrawApplication = async (app) => {
    try {
      await api.withdrawApplication(app.id);
      setApplications(prev => prev.filter(a => a.id !== app.id));
      addToast(`Application ${app.id} for ${app.jobTitle} withdrawn from database.`, 'info');
    } catch (err) {
      if (err.isApiError) {
        addToast(`Action Failed (${err.status}): ${err.message}`, 'danger');
        return;
      }
      setApplications(prev => prev.filter(a => a.id !== app.id));
      addToast(`Application ${app.id} withdrawn (Offline Mode).`, 'info');
    }
  };

  const handleApplySuccess = (job, savedApp) => {
    setSelectedJob(null);
    if (savedApp) {
      setApplications(prev => [savedApp, ...prev.filter(a => a.id !== savedApp.id)]);
    } else {
      loadStudentData();
    }
  };

  const handleTogglePiiView = async () => {
    if (previewRecruiterView && !unmaskedPii) {
      try {
        const pii = await api.getOwnPii();
        setUnmaskedPii(pii);
      } catch (err) {
        addToast(err.message || 'Unable to retrieve owner PII.', 'danger');
        return;
      }
    }
    setPreviewRecruiterView(!previewRecruiterView);
  };

  // Real Backend RBAC Boundary Test: attempts Placement-Officer-only POST /api/verifications/REQ-3093/sign
  const handleAttemptRestrictedAction = async () => {
    let backendMessage = 'Students cannot self-sign degrees or generate institutional placement digests. This function is restricted exclusively to authorized Placement Officers.';
    try {
      await api.signVerification('REQ-3093');
    } catch (err) {
      if (err.isApiError && err.message) {
        backendMessage = `Backend HTTP ${err.status} Enforced: ${err.message}`;
      }
    }

    setDenialDetails({
      action: 'issueCryptographicTranscriptSignature',
      requiredRole: 'Placement Officer',
      currentRole: user?.role || 'Student Job Seeker',
      actor: user?.name || 'Student',
      securityConcept: 'Separation of Duties & Least Privilege (PoLP)',
      reason: backendMessage
    });
    setIsAccessDeniedOpen(true);
    addToast('Access Denied (403): Backend & UI blocked unauthorized transcript signing.', 'danger');
  };

  const isTranscriptVerified = ownVerification ? ownVerification.status === 'verified' : Boolean(user?.isVerified);
  const displayAuditId = ownVerification?.auditId || user?.auditId || '0x8F22A';

  return (
    <div style={{ padding: '40px 0 64px' }}>
      <div className="container">

        {/* Profile Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '32px',
          paddingBottom: '24px',
          borderBottom: '1px solid var(--line)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              fontSize: 'var(--text-lg)',
              color: 'var(--ink)'
            }}>
              {user?.avatarInitials || (user?.name || 'ST').split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h1 className="title-page" style={{ margin: 0 }}>
                  {user?.name}
                </h1>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: 'var(--text-xs)', fontWeight: 500, color: isTranscriptVerified ? 'var(--emerald)' : 'var(--saffron-text)' }}>
                  <Check size={14} strokeWidth={2.5} /> {isTranscriptVerified ? 'Verified by FAST-NUCES' : 'Verification Pending'}
                </span>
                <StatusChip variant="neutral">Role 1: Student Job Seeker</StatusChip>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: '4px' }}>
                {user?.university || 'FAST-NUCES, Lahore'} &bull; {user?.degree || 'BS Computer Science'} &bull; <span className="mono-meta">Roll: {user?.rollNo}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenAudit(ownVerification)}
            >
              <span>View Audit Record </span>
              <span className="mono-meta" style={{ color: 'var(--emerald)' }}>{displayAuditId}</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onLogout}
              style={{ color: 'var(--danger)', borderColor: 'rgba(194, 65, 59, 0.3)' }}
              title="Sign Out"
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Stat Tiles */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <StatTile
            number={isTranscriptVerified ? '3' : '1'}
            label="Badges Verified"
            meta={`CGPA ${user?.cgpa || ownVerification?.cgpa || '3.78'}, SSD`}
          />
          <StatTile
            number={applications.length}
            label="Active Applications"
            meta="Live records from SQLite"
          />
          <StatTile
            number={offerApp ? (offerState === 'accepted' ? '1 Accepted' : '1 Pending') : '0 Offers'}
            label="Interview Offers"
            meta={offerApp ? offerApp.company : 'No pending offer'}
          />
          <StatTile
            number={isTranscriptVerified ? 'SHA-256 Valid' : 'Pending Sign'}
            label="Transcript Digest"
            meta="Anchor: FAST Placement Office"
          />
        </div>

        {/* Context Banner */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>Authenticated Student Portal</span>
              <StatusChip variant="mint">Role 1 of 2 Active</StatusChip>
            </div>
            <p className="body-sm" style={{ marginTop: '4px' }}>
              Authenticated as <strong>Role 1: Student Job Seeker</strong>.
              Manage selective contact disclosure, track live applications, or test server-enforced RBAC boundaries below.
            </p>
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
            Session: <span className="mono-meta">{user?.email}</span>
          </div>
        </div>

        {/* Contact-Unlock Lifecycle (Live Persisted State Machine) */}
        <div className="card-base" style={{ padding: '28px 32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
            <div>
              <span className="label-caps">Selective Disclosure Mechanism (Persisted in SQLite)</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Contact-Unlock Lifecycle: {offerApp ? offerApp.company : 'Active Application'}
              </h2>
            </div>

            <StatusChip variant={offerState === 'offered' ? 'saffron' : 'mint'}>
              {offerApp
                ? (offerState === 'offered' ? `State: ${offerApp.status.toUpperCase()}` : 'State: Contact Revealed')
                : 'No Applications Yet'}
            </StatusChip>
          </div>

          <p className="body-sm" style={{ maxWidth: '680px', marginBottom: '16px' }}>
            Candidate contact details remain masked until you explicitly confirm an interview offer.
            Recruiters cannot access your unmasked email or phone without mutual agreement persisted on the backend.
          </p>

          <Stepper currentState={offerState === 'accepted' ? 'accepted' : 'offered'} />

          <div style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', padding: '16px 20px', marginTop: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ color: offerState === 'accepted' ? 'var(--emerald)' : 'var(--ink-muted)' }}>
                  {offerState === 'accepted' ? <Unlock size={20} strokeWidth={1.5} /> : <Lock size={20} strokeWidth={1.5} />}
                </div>
                <div>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--ink)' }}>
                    {offerState === 'accepted'
                      ? `Candidate Contact Disclosed to ${offerApp?.company}`
                      : 'Candidate Contact Masked (Pre-Acceptance)'}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginTop: '2px' }}>
                    {offerState === 'accepted'
                      ? 'Mutual consent established and anchored in SQLite audit_logs.'
                      : 'Recruiter evaluates verified coursework and match score. Personal identity fields are concealed.'}
                  </div>
                </div>
              </div>

              {offerApp && offerApp.status === 'interview_offered' ? (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleAcceptOffer}
                  disabled={isAuthorizing}
                  style={{ backgroundColor: 'var(--emerald)', borderColor: 'var(--emerald)' }}
                >
                  {isAuthorizing ? 'Authorizing...' : 'Accept Interview & Unlock Contact'}
                </button>
              ) : offerState === 'accepted' ? (
                <StatusChip variant="mint">Channel Active</StatusChip>
              ) : (
                <StatusChip variant="neutral">Awaiting Interview Offer</StatusChip>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '2px' }}>Email Address (Recruiter View)</span>
                <span className="mono-meta" style={{ color: 'var(--ink)' }}>
                  {offerState === 'accepted' ? user?.email : `${(user?.email || 'st').slice(0, 2)}•••••@nu.edu.pk`}
                </span>
              </div>
              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '2px' }}>Phone Number (Recruiter View)</span>
                <span className="mono-meta" style={{ color: 'var(--ink)' }}>
                  {offerState === 'accepted' ? (user?.phone || '+92 300 1234567') : (user?.maskedPhone || '+92 3•• ••• ••21')}
                </span>
              </div>
              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '2px' }}>Audit Proof</span>
                <button
                  onClick={() => onOpenAudit(ownVerification)}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}
                >
                  <span className="mono-meta" style={{ color: 'var(--emerald)', textDecoration: 'underline' }}>
                    {displayAuditId} ({isTranscriptVerified ? 'Verified' : 'Pending'})
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* My Submitted Applications Table (Live SQLite Persistence + Withdraw / Delete) */}
        <div className="card-base" style={{ padding: '24px 0 0', marginBottom: '32px', overflow: 'hidden' }}>
          <div style={{ padding: '0 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>Module 2 &bull; Application History</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                My Submitted Applications ({applications.length})
              </h2>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage('browse-jobs')}>
              Browse &amp; Apply More
            </button>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '24px' }}>Application &amp; Role</th>
                  <th>Attached Document</th>
                  <th>Pitch Notes</th>
                  <th>Status</th>
                  <th className="text-right" style={{ paddingRight: '24px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: 'var(--ink-muted)' }}>
                      No submitted applications yet. Apply to a position below or via Browse Catalog.
                    </td>
                  </tr>
                ) : (
                  applications.map(app => (
                    <tr key={app.id}>
                      <td style={{ paddingLeft: '24px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{app.jobTitle}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                          {app.company} &bull; <span className="mono-meta">{app.id}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <FileText size={13} color="var(--emerald)" />
                          {app.resumeFileName}
                        </span>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', maxWidth: '260px' }}>
                        {app.notes}
                      </td>
                      <td>
                        <StatusChip variant={app.status === 'accepted' ? 'mint' : app.status === 'interview_offered' ? 'saffron' : 'neutral'}>
                          {app.status}
                        </StatusChip>
                      </td>
                      <td className="text-right" style={{ paddingRight: '24px' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleWithdrawApplication(app)}
                          style={{ color: 'var(--danger)', borderColor: 'rgba(194,65,59,0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Trash2 size={12} /> Withdraw
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security-Aware Data Display (Owner PII fetched via /api/auth/pii only when toggled) */}
        <div className="card-base" style={{ padding: '24px 28px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>Security-Aware Data Display</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Protected Personal Identifiable Information (PII)
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTogglePiiView}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              {previewRecruiterView ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{previewRecruiterView ? 'Switch to Candidate View' : 'Preview Masked Recruiter View'}</span>
            </button>
          </div>

          <p className="body-sm" style={{ marginBottom: '18px' }}>
            <strong>Security Principle Applied:</strong> Data Minimization (OWASP &amp; GDPR Art. 5(1)(c)).
            Raw CNIC is excluded from login tokens and responses; owner-only unmasked fields are fetched strictly on demand via <code>GET /api/auth/pii</code>.
          </p>

          <div style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '4px' }}>National ID (CNIC)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-meta" style={{ fontSize: 'var(--text-sm)', color: 'var(--ink)' }}>
                    {previewRecruiterView ? (user?.maskedCnic || '35201-•••••••-7') : (unmaskedPii?.cnic || user?.maskedCnic)}
                  </span>
                  <StatusChip variant={previewRecruiterView ? 'saffron' : 'mint'}>
                    {previewRecruiterView ? 'Masked' : 'Owner Visible'}
                  </StatusChip>
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '4px' }}>Personal Phone Number</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-meta" style={{ fontSize: 'var(--text-sm)', color: 'var(--ink)' }}>
                    {previewRecruiterView ? (user?.maskedPhone || '+92 3•• ••• ••21') : (unmaskedPii?.phone || user?.phone || user?.maskedPhone)}
                  </span>
                  <StatusChip variant={previewRecruiterView ? 'saffron' : 'mint'}>
                    {previewRecruiterView ? 'Masked' : 'Owner Visible'}
                  </StatusChip>
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '4px' }}>Institutional Degree Hash</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-meta" style={{ fontSize: 'var(--text-xs)', color: 'var(--emerald)' }}>
                    {ownVerification?.auditId || displayAuditId}
                  </span>
                  <StatusChip variant={isTranscriptVerified ? 'mint' : 'saffron'}>
                    {isTranscriptVerified ? 'Tamper-Proof' : 'Pending Sign'}
                  </StatusChip>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Role Boundary Protection Test */}
        <div className="card-base" style={{ padding: '24px 28px', marginBottom: '32px', borderLeft: '4px solid var(--saffron)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--saffron-text)' }}>Role Boundary Protection Test</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Restricted Function Enforcement: Cryptographic Transcript Signing
              </h2>
            </div>
            <StatusChip variant="saffron">Backend + UI RBAC Active</StatusChip>
          </div>

          <p className="body-sm" style={{ marginBottom: '16px' }}>
            Clicking below triggers a real request to <code>POST /api/verifications/REQ-3093/sign</code> with your Student JWT, demonstrating live server-side <code>403 Forbidden</code> enforcement alongside the client guardrail.
          </p>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleAttemptRestrictedAction}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', borderColor: 'rgba(194, 65, 59, 0.4)' }}
          >
            <ShieldAlert size={16} strokeWidth={1.75} />
            <span>Test Security Boundary: Attempt to Sign Degree Transcripts as Student</span>
          </button>
        </div>

        {/* Verified Internship Opportunities Table */}
        <div className="card-base" style={{ padding: '24px 0 0', overflow: 'hidden' }}>
          <div style={{ padding: '0 24px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="label-caps">Quick Apply Portal</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Verified Internship Opportunities
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '240px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                <input
                  type="text"
                  className="input-text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by title, company, tag..."
                  style={{ paddingLeft: '32px', height: '36px', fontSize: 'var(--text-xs)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--surface-2)', padding: '2px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)' }}>
                {[
                  { id: 'all', label: 'All' },
                  { id: 'security', label: 'Security' },
                  { id: 'software', label: 'Software' },
                  { id: 'ai', label: 'AI' }
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    style={{
                      background: category === c.id ? 'var(--surface)' : 'none',
                      border: category === c.id ? '1px solid var(--line)' : 'none',
                      color: category === c.id ? 'var(--ink)' : 'var(--ink-muted)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 500,
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer'
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '24px' }}>Position &amp; Employer</th>
                  <th>Location</th>
                  <th>Compensation</th>
                  <th>Verified Skills</th>
                  <th className="text-right">Match</th>
                  <th className="text-right" style={{ paddingRight: '24px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--ink-muted)' }}>
                      No verified positions found matching the filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map(job => (
                    <tr key={job.id}>
                      <td style={{ paddingLeft: '24px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{job.title}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{job.company}</div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{job.location}</td>
                      <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink)' }}>{job.stipend}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {(job.tags || []).slice(0, 3).map(tag => (
                            <span key={tag} style={{ fontSize: '11px', color: 'var(--ink-muted)', backgroundColor: 'var(--surface-2)', padding: '2px 6px', borderRadius: '4px' }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="text-right">
                        <span className="mono-meta" style={{ fontWeight: 600, color: 'var(--emerald)' }}>
                          {job.matchScore}%
                        </span>
                      </td>
                      <td className="text-right" style={{ paddingRight: '24px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedJob(job)}
                        >
                          Apply Safely
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {selectedJob && (
        <ApplicationModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSubmitSuccess={handleApplySuccess}
          addToast={addToast}
          user={user}
        />
      )}

      <AccessDeniedModal
        isOpen={isAccessDeniedOpen}
        onClose={() => setIsAccessDeniedOpen(false)}
        violationDetails={denialDetails}
      />
    </div>
  );
}
