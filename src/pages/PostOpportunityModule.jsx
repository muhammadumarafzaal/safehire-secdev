import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Send,
  ArrowRight,
  RefreshCw,
  ShieldAlert,
  Pencil,
  Trash2,
  X
} from 'lucide-react';
import StatusChip from '../components/StatusChip';
import {
  validateOpportunityForm,
  generateOpportunityDigest,
  sanitizeInput
} from '../data/opportunitiesData';
import { api } from '../services/api';

const EMPTY_FORM = (user) => ({
  title: '',
  company: user?.role === 'Placement Officer' ? 'FAST-NUCES Career Directorate' : 'Trillium Information Security',
  category: 'security',
  mode: 'hybrid',
  stipendAmount: '55000',
  minCgpa: '3.00',
  tags: 'OWASP, Penetration Testing, Python',
  description: ''
});

/**
 * Module 1: Post, Update & Manage Verified Internship Opportunities
 * Lead Developer: Muhammad Umar Afzaal (23F-3106)
 */
export default function PostOpportunityModule({
  onAddOpportunity,
  onUpdateOpportunity,
  onDeleteOpportunity,
  recentPostings = [],
  setCurrentPage,
  addToast,
  user
}) {
  const [formData, setFormData] = useState(() => EMPTY_FORM(user));
  const [editingJobId, setEditingJobId] = useState(null);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);

  const isOfficer = user?.role === 'Placement Officer' || user?.roleKey === 'placement_officer';

  const handleQuickFillPreset = () => {
    setFormData({
      title: 'Cloud Security Trainee',
      company: 'Systems Limited (Cyber Defense Lab)',
      category: 'security',
      mode: 'hybrid',
      stipendAmount: '58000',
      minCgpa: '3.20',
      tags: 'AWS GuardDuty, Docker, SAST, Python',
      description: 'Assist the Cloud Security Operations team with vulnerability triage, container hardening, and automated CI/CD security posture management.'
    });
    setErrors({});
    setApiError(null);
    if (addToast) addToast('Classroom Demo Preset populated successfully.', 'info');
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    if (apiError) setApiError(null);
  };

  const handleTestXssPayload = () => {
    setFormData(prev => ({
      ...prev,
      title: "AppSec Intern <script>alert('XSS-Executed')</script>",
      description: "Evaluating defenses against XSS. Payload: <img src=x onerror=alert('Image-XSS')> Safe rendering ensures text is displayed as inert data."
    }));
    if (addToast) addToast('XSS Test Payloads injected into Title & Description fields.', 'warning');
  };

  const handleStartEdit = (job) => {
    setEditingJobId(job.id);
    setFormData({
      title: job.title,
      company: job.company,
      category: job.category,
      mode: job.mode,
      stipendAmount: String(job.stipendAmount),
      minCgpa: String(job.minCgpa),
      tags: Array.isArray(job.tags) ? job.tags.join(', ') : (job.tags || ''),
      description: job.description
    });
    setErrors({});
    setApiError(null);
    setSubmissionSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingJobId(null);
    setFormData(EMPTY_FORM(user));
    setErrors({});
    setApiError(null);
  };

  const handleDeleteJob = async (job) => {
    try {
      await api.deleteOpportunity(job.id);
      if (onDeleteOpportunity) onDeleteOpportunity(job.id);
      if (editingJobId === job.id) handleCancelEdit();
      if (addToast) addToast(`Opportunity "${job.title}" revoked from database.`, 'success');
    } catch (err) {
      if (err.isApiError) {
        if (addToast) addToast(`Action Denied (${err.status}): ${err.message}`, 'danger');
        return;
      }
      if (!isOfficer) {
        if (addToast) addToast('403 Forbidden: Only Placement Officers can revoke opportunities.', 'danger');
        return;
      }
      if (onDeleteOpportunity) onDeleteOpportunity(job.id);
      if (addToast) addToast(`Opportunity "${job.title}" revoked (Offline Preview).`, 'info');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionSuccess(null);
    setApiError(null);

    if (!user) {
      if (addToast) addToast('Authentication Required: Please sign in first.', 'danger');
      setCurrentPage('login');
      return;
    }

    const validation = validateOpportunityForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      if (addToast) addToast('Form validation failed. Please correct highlighted errors.', 'danger');
      return;
    }

    setIsSubmitting(true);

    try {
      const savedJob = editingJobId
        ? await api.updateOpportunity(editingJobId, formData)
        : await api.createOpportunity(formData);

      if (editingJobId) {
        if (onUpdateOpportunity) onUpdateOpportunity(savedJob);
      } else if (onAddOpportunity) {
        onAddOpportunity(savedJob);
      }

      setSubmissionSuccess({
        job: savedJob,
        digest: savedJob.auditDigest,
        sha256: savedJob.auditHash,
        isUpdate: Boolean(editingJobId)
      });

      setIsSubmitting(false);
      setErrors({});
      setEditingJobId(null);
      setFormData(EMPTY_FORM(user));

      if (addToast) {
        addToast(
          editingJobId
            ? `Opportunity "${savedJob.title}" updated and re-signed (${savedJob.auditDigest}).`
            : `Opportunity "${savedJob.title}" persisted to database with digest ${savedJob.auditDigest}!`,
          'success'
        );
      }
    } catch (apiErr) {
      setIsSubmitting(false);

      // CRITICAL SECURITY FIX: Never mask real 400/401/403 API rejections behind offline success!
      if (apiErr.isApiError) {
        setApiError(`${apiErr.status}: ${apiErr.message}`);
        if (apiErr.data && apiErr.data.errors) {
          setErrors(apiErr.data.errors);
        }
        if (addToast) addToast(`Backend rejected submission (${apiErr.status}): ${apiErr.message}`, 'danger');
        return;
      }

      // Offline static GitHub Pages fallback ONLY when backend is truly unreachable
      const sanitizedTitle = sanitizeInput(formData.title);
      const sanitizedCompany = sanitizeInput(formData.company);
      const sanitizedDesc = sanitizeInput(formData.description);
      const parsedTags = formData.tags
        .split(',')
        .map(t => sanitizeInput(t))
        .filter(Boolean);

      const cryptoProof = generateOpportunityDigest(sanitizedTitle, sanitizedCompany);
      const stipendNum = Number(formData.stipendAmount);

      const fallbackOpportunity = {
        id: editingJobId || `JOB-${Math.floor(10 + Math.random() * 90)}`,
        title: sanitizedTitle,
        company: sanitizedCompany,
        verified: true,
        location: `${formData.mode === 'remote' ? 'Remote' : 'Lahore'} (${formData.mode.charAt(0).toUpperCase() + formData.mode.slice(1)})`,
        mode: formData.mode,
        category: formData.category,
        stipend: `PKR ${stipendNum.toLocaleString()} / mo`,
        stipendAmount: stipendNum,
        minCgpa: Number(formData.minCgpa),
        matchScore: 92,
        tags: parsedTags,
        description: sanitizedDesc,
        auditDigest: cryptoProof.digestId,
        auditHash: cryptoProof.fullSha256,
        postedBy: `${user.name} (${user.role})`,
        createdById: user.id,
        postedAt: new Date().toISOString().split('T')[0],
        status: 'active'
      };

      if (editingJobId) {
        if (onUpdateOpportunity) onUpdateOpportunity(fallbackOpportunity);
      } else if (onAddOpportunity) {
        onAddOpportunity(fallbackOpportunity);
      }

      setSubmissionSuccess({
        job: fallbackOpportunity,
        digest: cryptoProof.digestId,
        sha256: cryptoProof.fullSha256,
        isUpdate: Boolean(editingJobId)
      });

      setErrors({});
      setEditingJobId(null);
      setFormData(EMPTY_FORM(user));
      if (addToast) {
        addToast(`Opportunity "${sanitizedTitle}" saved with digest ${cryptoProof.digestId} (Offline Mode).`, 'success');
      }
    }
  };

  return (
    <div style={{ padding: '40px 0 64px' }}>
      <div className="container">

        {/* Module Header */}
        <div style={{
          marginBottom: '32px',
          paddingBottom: '24px',
          borderBottom: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span className="label-caps" style={{ color: 'var(--emerald)' }}>
                Module 1 &bull; Requisition Lifecycle
              </span>
              <StatusChip variant="mint">Lead: Muhammad Umar Afzaal (23F-3106)</StatusChip>
              <StatusChip variant="saffron">Create / Update / Revoke</StatusChip>
            </div>

            <h1 className="title-display" style={{ fontSize: '32px', marginBottom: '8px', color: 'var(--ink)' }}>
              {editingJobId ? `Update Opportunity (${editingJobId})` : 'Post Verified Internship Opportunity'}
            </h1>
            <p className="body-text" style={{ maxWidth: '720px' }}>
              Publish, update, and manage authenticated semester internship positions. Every requisition undergoes client &amp; server schema validation, anti-XSS sanitization, and SHA-256 verification digest generation.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleQuickFillPreset}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              title="Auto-fill form with valid classroom demo data"
            >
              <Sparkles size={14} color="var(--saffron)" />
              <span>1-Click Demo Fill</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTestXssPayload}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--danger)' }}
              title="Test XSS Defense with script and img tags"
            >
              <ShieldAlert size={14} color="var(--danger)" />
              <span>Test XSS Payloads</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCurrentPage('browse-jobs')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>Explore Catalog (Module 2)</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '32px' }}>

          {/* LEFT: The Requisition Form */}
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: '28px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Briefcase size={20} color="var(--pine)" />
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink)' }}>
                  {editingJobId ? `Edit Requisition ${editingJobId}` : 'Requisition Parameters'}
                </h2>
              </div>
              {editingJobId && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancelEdit} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <X size={13} /> Cancel Edit
                </button>
              )}
            </div>

            {apiError && (
              <div style={{ backgroundColor: 'var(--danger-soft)', border: '1px solid rgba(194, 65, 59, 0.35)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: '18px', color: '#821D18', fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} />
                <span>{apiError}</span>
              </div>
            )}

            {submissionSuccess && (
              <div style={{
                backgroundColor: 'var(--mint)',
                border: '1px solid var(--emerald)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                marginBottom: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <CheckCircle2 size={18} color="var(--emerald)" />
                  <strong style={{ color: 'var(--pine)', fontSize: 'var(--text-sm)' }}>
                    {submissionSuccess.isUpdate ? 'Requisition Updated & Re-Signed!' : 'Requisition Authenticated & Published!'}
                  </strong>
                </div>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink)', marginBottom: '8px' }}>
                  Position "<strong>{submissionSuccess.job.title}</strong>" was signed and persisted into the active catalog.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--pine)' }}>
                  <span>Audit Block: <strong>{submissionSuccess.digest}</strong></span>
                  <span>•</span>
                  <span>Digest: <code>{submissionSuccess.sha256.substring(0, 22)}...</code></span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                  Position Title <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Junior AppSec Analyst Intern"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${errors.title ? 'var(--danger)' : 'var(--line)'}`,
                    fontSize: 'var(--text-sm)',
                    outline: 'none',
                    backgroundColor: 'var(--surface)'
                  }}
                />
                {errors.title && (
                  <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.title}
                  </p>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                    Organization / Company <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Systems Limited"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${errors.company ? 'var(--danger)' : 'var(--line)'}`,
                      fontSize: 'var(--text-sm)',
                      outline: 'none',
                      backgroundColor: 'var(--surface)'
                    }}
                  />
                  {errors.company && (
                    <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={12} /> {errors.company}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                    Domain Category <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line)',
                      fontSize: 'var(--text-sm)',
                      outline: 'none',
                      backgroundColor: 'var(--surface)'
                    }}
                  >
                    <option value="security">Cybersecurity &amp; AppSec</option>
                    <option value="software">Full-Stack Software Engineering</option>
                    <option value="ai">AI &amp; Data Intelligence</option>
                    <option value="devops">DevSecOps &amp; Cloud Infrastructure</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                    Monthly Stipend (PKR) <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="1000"
                    placeholder="55000"
                    value={formData.stipendAmount}
                    onChange={(e) => handleInputChange('stipendAmount', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${errors.stipendAmount ? 'var(--danger)' : 'var(--line)'}`,
                      fontSize: 'var(--text-sm)',
                      outline: 'none'
                    }}
                  />
                  {errors.stipendAmount ? (
                    <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px' }}>
                      {errors.stipendAmount}
                    </p>
                  ) : (
                    <span style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>Min PKR 30,000 SLA</span>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                    Work Mode <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <select
                    value={formData.mode}
                    onChange={(e) => handleInputChange('mode', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line)',
                      fontSize: 'var(--text-sm)',
                      outline: 'none',
                      backgroundColor: 'var(--surface)'
                    }}
                  >
                    <option value="hybrid">Hybrid (2d Office / 3d Remote)</option>
                    <option value="remote">Fully Remote</option>
                    <option value="on-site">On-site Campus / Office</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                    Cutoff CGPA (Max 4.0) <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="2.0"
                    max="4.0"
                    placeholder="3.00"
                    value={formData.minCgpa}
                    onChange={(e) => handleInputChange('minCgpa', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${errors.minCgpa ? 'var(--danger)' : 'var(--line)'}`,
                      fontSize: 'var(--text-sm)',
                      outline: 'none'
                    }}
                  />
                  {errors.minCgpa && (
                    <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px' }}>
                      {errors.minCgpa}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                  Required Skills &amp; Security Badges (comma separated) <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. OWASP Top 10, Penetration Testing, Python, Docker"
                  value={formData.tags}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${errors.tags ? 'var(--danger)' : 'var(--line)'}`,
                    fontSize: 'var(--text-sm)',
                    outline: 'none'
                  }}
                />
                {errors.tags && (
                  <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.tags}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--ink)' }}>
                    Detailed Requisition Description &amp; Scope <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                    Anti-XSS Filter Active (No HTML / Event Handlers)
                  </span>
                </div>
                <textarea
                  rows={4}
                  placeholder="Describe the candidate responsibilities, projects, and security expectations..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${errors.description ? 'var(--danger)' : 'var(--line)'}`,
                    fontSize: 'var(--text-sm)',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
                {errors.description && (
                  <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.description}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  <ShieldCheck size={14} color="var(--emerald)" />
                  <span>Submissions generate an immutable 0xVER digest</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={15} className="spin" />
                      <span>Validating &amp; Signing...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>{editingJobId ? 'Save Updated Opportunity' : 'Post Verified Opportunity'}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* RIGHT: Live Feed with Update / Revoke Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            <div style={{
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-md)',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <ShieldCheck size={18} color="var(--emerald)" />
                <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--ink)' }}>
                  Module 1 Validation &amp; Security Rules
                </h3>
              </div>
              <ul style={{ fontSize: 'var(--text-xs)', color: 'var(--ink)', paddingLeft: '18px', lineHeight: 1.6 }}>
                <li><strong>Authenticated Session Required:</strong> Unauthenticated requests are rejected with <code>401 Unauthorized</code>.</li>
                <li><strong>Fair-Stipend Standard:</strong> Enforces PKR 30,000 &ndash; 500,000 SLA on both client and server.</li>
                <li><strong>Anti-XSS Validation:</strong> Rejects HTML tags, <code>&lt;script&gt;</code>, and inline handlers (<code>onerror=</code>) across all fields.</li>
                <li><strong>RBAC Revocation:</strong> Only Placement Officers can delete requisitions (<code>403 Forbidden</code> for students).</li>
              </ul>
            </div>

            <div style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-md)',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--ink)' }}>
                    Live Posted Opportunities
                  </h3>
                  <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                    Synchronized with SQLite database
                  </span>
                </div>
                <StatusChip variant="mint">{recentPostings.length} Active</StatusChip>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '440px', overflowY: 'auto' }}>
                {recentPostings.slice(0, 8).map((job) => {
                  const canModify = isOfficer || (job.createdById && job.createdById === user?.id);
                  return (
                    <div
                      key={job.id}
                      style={{
                        padding: '14px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--paper)',
                        border: '1px solid var(--line)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px', gap: '8px' }}>
                        <div>
                          <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--ink)' }}>
                            {job.title}
                          </h4>
                          <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                            {job.company} &bull; {job.location}
                          </div>
                        </div>
                        <StatusChip variant="neutral">{job.auditDigest || '0xVER-INIT'}</StatusChip>
                      </div>

                      <p style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {job.description}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--emerald)' }}>
                          {job.stipend}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                            CGPA &ge; {Number(job.minCgpa || 3.0).toFixed(2)}
                          </span>
                          {canModify && (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(job)}
                              title="Edit Requisition"
                              style={{ background: 'none', border: '1px solid var(--line)', borderRadius: '3px', padding: '2px 6px', cursor: 'pointer', color: 'var(--pine)', display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}
                            >
                              <Pencil size={10} /> Edit
                            </button>
                          )}
                          {isOfficer && (
                            <button
                              type="button"
                              onClick={() => handleDeleteJob(job)}
                              title="Revoke Requisition (Placement Officer Only)"
                              style={{ background: 'none', border: '1px solid rgba(194,65,59,0.3)', borderRadius: '3px', padding: '2px 6px', cursor: 'pointer', color: 'var(--danger)', display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}
                            >
                              <Trash2 size={10} /> Revoke
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage('browse-jobs')}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <span>Search &amp; Filter All in Module 2 Explorer</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
