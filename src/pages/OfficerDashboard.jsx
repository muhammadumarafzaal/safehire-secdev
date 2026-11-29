import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  LogOut,
  Key,
  Search,
  Trash2,
  Send
} from 'lucide-react';
import StatTile from '../components/StatTile';
import StatusChip from '../components/StatusChip';
import { INITIAL_VERIFICATION_QUEUE, INITIAL_COMPANY_VETTING } from '../data/demoUsers';
import { api } from '../services/api';

export default function OfficerDashboard({
  user,
  onOpenAudit,
  onLogout,
  addToast,
  setCurrentPage,
  opportunities = [],
  onDeleteOpportunity
}) {
  const [verificationQueue, setVerificationQueue] = useState(INITIAL_VERIFICATION_QUEUE);
  const [companyList, setCompanyList] = useState(INITIAL_COMPANY_VETTING);
  const [applications, setApplications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [signingStudentId, setSigningStudentId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isOfficer = user?.role === 'Placement Officer' || user?.roleKey === 'placement_officer';

  const loadOfficerData = useCallback(async () => {
    try {
      const [verData, compData, appData, logData] = await Promise.all([
        api.getVerifications(),
        api.getCompanies(),
        api.getApplications(),
        api.getAuditLogs()
      ]);
      if (Array.isArray(verData) && verData.length > 0) setVerificationQueue(verData);
      if (Array.isArray(compData) && compData.length > 0) setCompanyList(compData);
      if (Array.isArray(appData)) setApplications(appData);
      if (Array.isArray(logData)) setAuditLogs(logData);
    } catch (err) {
      console.warn('Unable to load officer dashboard data:', err.message);
    }
  }, []);

  useEffect(() => {
    loadOfficerData();
  }, [loadOfficerData]);

  const pendingCount = verificationQueue.filter(item => item.status === 'pending').length;
  const verifiedCount = verificationQueue.filter(item => item.status === 'verified').length;
  const approvedCompaniesCount = companyList.filter(c => c.status === 'approved').length;

  // Cryptographic Transcript Signing (Officer RBAC Protected)
  const handleSignTranscript = async (student) => {
    if (!isOfficer) {
      addToast('Security Violation: Unauthorized execution of institutional signing function.', 'danger');
      return;
    }

    setSigningStudentId(student.id);

    try {
      const signedData = await api.signVerification(student.id);
      setVerificationQueue(prev => prev.map(item => (
        item.id === student.id
          ? {
              ...item,
              status: 'verified',
              auditHash: signedData.auditHash,
              auditId: signedData.auditId,
              signedBy: signedData.signedBy,
              signedAt: signedData.signedAt
            }
          : item
      )));

      setSigningStudentId(null);
      addToast(`Cryptographic transcript signature issued for ${student.name} (${student.rollNo}). Audit Block ID: ${signedData.auditId}`, 'success');
      loadOfficerData();
    } catch (err) {
      setSigningStudentId(null);
      if (err.isApiError) {
        addToast(`Signing Rejected (${err.status}): ${err.message}`, 'danger');
        return;
      }

      // Offline static preview fallback ONLY when backend is unreachable
      const randomHex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const generatedHash = `sha256:e93f${randomHex}88c1a`;
      const generatedAuditId = `0x${Math.floor(100000 + Math.random() * 900000).toString(16).toUpperCase()}`;

      setVerificationQueue(prev => prev.map(item => (
        item.id === student.id
          ? { ...item, status: 'verified', auditHash: generatedHash, auditId: generatedAuditId }
          : item
      )));
      addToast(`Cryptographic transcript signature issued for ${student.name} (Offline Preview).`, 'success');
    }
  };

  // Persisted Corporate Partner Vetting
  const handleToggleCompany = async (company) => {
    const nextStatus = company.status === 'approved' ? 'revoked' : 'approved';
    try {
      const updated = await api.updateCompanyStatus(company.id, nextStatus);
      setCompanyList(prev => prev.map(c => (c.id === company.id ? updated : c)));
      addToast(`Corporate status for ${company.name} persisted as: ${nextStatus.toUpperCase()}`, nextStatus === 'approved' ? 'success' : 'warning');
      loadOfficerData();
    } catch (err) {
      if (err.isApiError) {
        addToast(`Update Denied (${err.status}): ${err.message}`, 'danger');
        return;
      }
      setCompanyList(prev => prev.map(c => (c.id === company.id ? { ...c, status: nextStatus } : c)));
      addToast(`Corporate status for ${company.name} updated (Offline Preview).`, 'info');
    }
  };

  // Extend Interview Offer (persisted to SQLite)
  const handleExtendOffer = async (app) => {
    try {
      const updated = await api.offerInterview(app.id);
      setApplications(prev => prev.map(a => (a.id === app.id ? updated : a)));
      addToast(`Interview offer extended for ${app.studentName} (${app.jobTitle}). Contact remains masked until student accepts.`, 'success');
      loadOfficerData();
    } catch (err) {
      if (err.isApiError) {
        addToast(`Offer Failed (${err.status}): ${err.message}`, 'danger');
      }
    }
  };

  // Revoke / Delete Opportunity (Module 1 Officer CRUD)
  const handleRevokeOpportunity = async (job) => {
    try {
      await api.deleteOpportunity(job.id);
      if (onDeleteOpportunity) onDeleteOpportunity(job.id);
      addToast(`Opportunity "${job.title}" (${job.id}) revoked from database.`, 'success');
      loadOfficerData();
    } catch (err) {
      if (err.isApiError) {
        addToast(`Revocation Denied (${err.status}): ${err.message}`, 'danger');
        return;
      }
      if (onDeleteOpportunity) onDeleteOpportunity(job.id);
    }
  };

  const filteredQueue = verificationQueue.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.degree.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: '40px 0 64px' }}>
      <div className="container">

        {/* Officer Profile Header */}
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
              backgroundColor: 'var(--pine)',
              border: '1px solid var(--pine)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              fontSize: 'var(--text-lg)',
              color: '#F6F4EE'
            }}>
              {user?.avatarInitials || 'TM'}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h1 className="title-page" style={{ margin: 0 }}>
                  {user?.name || 'Dr. Tariq Mahmood'}
                </h1>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--pine)' }}>
                  <Key size={14} /> Institutional Signing Authority
                </span>
                <StatusChip variant="neutral">Role 2: University Placement Officer</StatusChip>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: '4px' }}>
                FAST-NUCES Directorate of Career Services &bull; <span className="mono-meta">Officer ID: {user?.officerId || 'PO-FAST-092'}</span> &bull; <span className="mono-meta">Key: {user?.signingKeyId || 'FAST-ED25519-2026'}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setCurrentPage && setCurrentPage('post-job')}
            >
              <span>Post Opportunity (M1)</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setCurrentPage && setCurrentPage('browse-jobs')}
            >
              <span>Browse Catalog (M2)</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenAudit(null)}
            >
              <span>Audit Ledger </span>
              <span className="mono-meta" style={{ color: 'var(--emerald)' }}>0x8F22A</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onLogout}
              style={{ color: 'var(--danger)', borderColor: 'rgba(194, 65, 59, 0.3)' }}
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Stat Tiles */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <StatTile number={pendingCount} label="Pending Transcripts" meta="Queue awaiting digital signature" />
          <StatTile number={approvedCompaniesCount} label="Vetted Employers" meta="Corporate recruiters approved" />
          <StatTile number={verifiedCount} label="Signed Transcripts" meta="Tamper-evident badges issued" />
          <StatTile number={`${auditLogs.length} Events`} label="Live Audit Ledger" meta="SQLite immutable telemetry" />
        </div>

        {/* SECTION 1: Transcript Verification Console */}
        <div className="card-base" style={{ padding: '28px 32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="label-caps" style={{ color: 'var(--emerald)' }}>Module 2 &bull; Role-Restricted Function</span>
                <StatusChip variant="mint">Authorized Privilege: Placement Officer</StatusChip>
              </div>
              <h2 className="title-card" style={{ marginTop: '4px' }}>
                Cryptographic Transcript Signing &amp; Verification Console
              </h2>
            </div>

            <div style={{ position: 'relative', width: '220px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
              <input
                type="text"
                className="input-text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate queue..."
                style={{ paddingLeft: '32px', height: '34px', fontSize: 'var(--text-xs)' }}
              />
            </div>
          </div>

          <p className="body-sm" style={{ maxWidth: '780px', marginBottom: '20px' }}>
            <strong>Security Specification:</strong> Enforces <strong>Separation of Duties</strong>. Records synchronize directly with SQLite via <code>GET /api/verifications</code> and <code>POST /api/verifications/:id/sign</code>.
          </p>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '16px' }}>Student Name &amp; Roll No</th>
                  <th>Degree Program</th>
                  <th>Official CGPA</th>
                  <th>Academic Context</th>
                  <th>Verification Status</th>
                  <th className="text-right" style={{ paddingRight: '16px' }}>Signing Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map(student => (
                  <tr key={student.id}>
                    <td style={{ paddingLeft: '16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{student.name}</div>
                      <div className="mono-meta" style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{student.rollNo}</div>
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink)' }}>{student.degree}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{student.cgpa}</span>
                      <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}> / 4.00</span>
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', maxWidth: '240px' }}>
                      {student.academicNotes}
                    </td>
                    <td>
                      {student.status === 'verified' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <StatusChip variant="mint">
                            <CheckCircle2 size={12} /> Verified &amp; Signed
                          </StatusChip>
                          {student.auditId && (
                            <span className="mono-meta" style={{ fontSize: '10px', color: 'var(--emerald)' }}>
                              Digest: {student.auditId}
                            </span>
                          )}
                        </div>
                      ) : (
                        <StatusChip variant="saffron">
                          <Clock size={12} /> Awaiting Signature
                        </StatusChip>
                      )}
                    </td>
                    <td className="text-right" style={{ paddingRight: '16px' }}>
                      {student.status === 'pending' ? (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSignTranscript(student)}
                          disabled={signingStudentId === student.id}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Key size={13} />
                          <span>{signingStudentId === student.id ? 'Signing...' : 'Sign Transcript'}</span>
                        </button>
                      ) : (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onOpenAudit(student)}
                          style={{ fontSize: '11px', padding: '4px 8px' }}
                        >
                          View Signature
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 2: Active Requisitions Management (Module 1 Delete / Update) */}
        <div className="card-base" style={{ padding: '28px 32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>Module 1 &bull; Requisition Governance</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Manage Active Verified Opportunities ({opportunities.length})
              </h2>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage('post-job')}>
              + New Requisition
            </button>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '16px' }}>Position &amp; Employer</th>
                  <th>Stipend</th>
                  <th>Audit Digest</th>
                  <th className="text-right" style={{ paddingRight: '16px' }}>Officer Action</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map(job => (
                  <tr key={job.id}>
                    <td style={{ paddingLeft: '16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{job.title}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{job.company} &bull; {job.location}</div>
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>{job.stipend}</td>
                    <td>
                      <span className="mono-meta" style={{ fontSize: '11px', color: 'var(--emerald)' }}>
                        {job.auditDigest}
                      </span>
                    </td>
                    <td className="text-right" style={{ paddingRight: '16px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleRevokeOpportunity(job)}
                        style={{ color: 'var(--danger)', borderColor: 'rgba(194,65,59,0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Trash2 size={12} /> Revoke Listing
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3: Candidate Applications Review & Offer Extension (Data Minimization) */}
        <div className="card-base" style={{ padding: '28px 32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--pine)' }}>Module 2 &bull; Candidate Applications Feed</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Submitted Applications &amp; Interview Offers ({applications.length})
              </h2>
            </div>
            <StatusChip variant="mint">PII Masked Until Accepted</StatusChip>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '16px' }}>Candidate</th>
                  <th>Applied Role</th>
                  <th>Email (Minimization State)</th>
                  <th>Status</th>
                  <th className="text-right" style={{ paddingRight: '16px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-muted)' }}>
                      No candidate applications recorded in database yet.
                    </td>
                  </tr>
                ) : (
                  applications.map(app => (
                    <tr key={app.id}>
                      <td style={{ paddingLeft: '16px' }}>
                        <div style={{ fontWeight: 600 }}>{app.studentName}</div>
                        <div className="mono-meta" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{app.rollNo}</div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)' }}>{app.jobTitle} ({app.company})</td>
                      <td className="mono-meta" style={{ fontSize: 'var(--text-xs)', color: app.contactRevealed ? 'var(--emerald)' : 'var(--ink-muted)' }}>
                        {app.studentEmail}
                      </td>
                      <td>
                        <StatusChip variant={app.status === 'accepted' ? 'mint' : app.status === 'interview_offered' ? 'saffron' : 'neutral'}>
                          {app.status}
                        </StatusChip>
                      </td>
                      <td className="text-right" style={{ paddingRight: '16px' }}>
                        {app.status === 'submitted' ? (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleExtendOffer(app)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Send size={12} /> Extend Offer
                          </button>
                        ) : (
                          <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                            {app.contactRevealed ? 'Contact Unlocked' : 'Awaiting Student'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 4: Corporate Employer Vetting (Persisted in SQLite) */}
        <div className="card-base" style={{ padding: '28px 32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
            <div>
              <span className="label-caps">Corporate Partner Authorization</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Corporate Recruiter Credential Vetting
              </h2>
            </div>
            <StatusChip variant="neutral">Persisted in SQLite</StatusChip>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '16px' }}>Company Name</th>
                  <th>Industry Domain</th>
                  <th>Active Postings</th>
                  <th>Compliance Score</th>
                  <th>Authorization Status</th>
                  <th className="text-right" style={{ paddingRight: '16px' }}>Vetting Action</th>
                </tr>
              </thead>
              <tbody>
                {companyList.map(comp => (
                  <tr key={comp.id}>
                    <td style={{ paddingLeft: '16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{comp.name}</div>
                      <div className="mono-meta" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{comp.auditDigest}</div>
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink)' }}>{comp.domain}</td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>{comp.internships} position(s)</td>
                    <td style={{ fontSize: 'var(--text-xs)', color: comp.slaCompliance === '100%' ? 'var(--emerald)' : 'var(--ink)' }}>
                      {comp.slaCompliance}
                    </td>
                    <td>
                      {comp.status === 'approved' && <StatusChip variant="mint">Approved Partner</StatusChip>}
                      {comp.status === 'pending_review' && <StatusChip variant="saffron">Pending Review</StatusChip>}
                      {comp.status === 'revoked' && <StatusChip variant="danger">Revoked / Suspended</StatusChip>}
                    </td>
                    <td className="text-right" style={{ paddingRight: '16px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleCompany(comp)}
                        style={{
                          fontSize: '11px',
                          color: comp.status === 'approved' ? 'var(--danger)' : 'var(--emerald)',
                          borderColor: comp.status === 'approved' ? 'rgba(194, 65, 59, 0.3)' : 'var(--emerald)'
                        }}
                      >
                        {comp.status === 'approved' ? 'Revoke Access' : 'Approve Partner'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 5: Live Tamper-Evident Security Telemetry from SQLite */}
        <div className="card-base" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div>
              <span className="label-caps">Institutional Audit Log</span>
              <h2 className="title-card" style={{ marginTop: '2px' }}>
                Live Tamper-Evident Security Telemetry
              </h2>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenAudit(null)}
            >
              Open Full Cryptographic Drawer
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {auditLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '12px 14px',
                  backgroundColor: 'var(--surface-2)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)',
                  border: '1px solid var(--line)'
                }}
              >
                <div>
                  <span className="mono-meta" style={{ fontWeight: 600, color: 'var(--ink)' }}>{log.action}</span>
                  <span style={{ color: 'var(--ink-muted)', marginLeft: '8px' }}>by {log.performedBy} &mdash; {log.details}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="mono-meta" style={{ color: 'var(--emerald)' }}>{(log.blockHash || '').slice(0, 16)}</span>
                  <span style={{ color: 'var(--ink-muted)' }}>{log.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
