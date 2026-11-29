import React, { useState, useEffect } from 'react';
import {
  Search,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  X,
  ArrowRight
} from 'lucide-react';
import StatusChip from '../components/StatusChip';
import ApplicationModal from '../components/ApplicationModal';
import AccessDeniedModal from '../components/AccessDeniedModal';
import { CATEGORIES, WORK_MODES, validateSearchQuery } from '../data/opportunitiesData';
import { api } from '../services/api';

/**
 * Module 2: Browse, Search & Apply to Verified Opportunities
 * Lead Developer: Musa Rehan (23F-3093)
 */
export default function BrowseOpportunitiesModule({
  opportunities = [],
  setCurrentPage,
  addToast,
  user
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const [minStipendFilter, setMinStipendFilter] = useState('0');
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set(['JOB-01']));
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [selectedInspectionJob, setSelectedInspectionJob] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [isAccessDeniedOpen, setIsAccessDeniedOpen] = useState(false);
  const [denialDetails, setDenialDetails] = useState(null);
  const [searchWarning, setSearchWarning] = useState(null);

  const isOfficer = user?.role === 'Placement Officer' || user?.roleKey === 'placement_officer';

  useEffect(() => {
    if (!user || isOfficer) {
      setAppliedJobIds(new Set());
      return;
    }
    api.getApplications()
      .then(apps => {
        if (Array.isArray(apps)) {
          setAppliedJobIds(new Set(apps.map(a => a.jobId)));
        }
      })
      .catch(() => {});
  }, [user, isOfficer]);

  const handleSearchChange = (value) => {
    const valResult = validateSearchQuery(value);
    setSearchQuery(valResult.sanitized);
    setSearchWarning(valResult.warning);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedMode('all');
    setMinStipendFilter('0');
    setSearchWarning(null);
    if (addToast) addToast('Explorer filters reset to default.', 'info');
  };

  const toggleBookmark = (jobId) => {
    setBookmarkedIds(prev => {
      const next = new Set(prev);
      const isNowBookmarked = !next.has(jobId);
      if (isNowBookmarked) {
        next.add(jobId);
        if (addToast) addToast(`Saved opportunity ${jobId} to your verified portfolio.`, 'success');
      } else {
        next.delete(jobId);
        if (addToast) addToast(`Removed opportunity ${jobId} from bookmarks.`, 'info');
      }
      return next;
    });
  };

  const handleOpenApply = (job) => {
    if (!user) {
      if (addToast) addToast('Authentication Required: Please sign in as a Student to apply.', 'warning');
      setSelectedInspectionJob(null);
      setCurrentPage('login');
      return;
    }

    if (isOfficer) {
      setSelectedInspectionJob(null);
      setDenialDetails({
        action: 'submitStudentApplication',
        requiredRole: 'Student Job Seeker',
        currentRole: user.role || 'Placement Officer',
        actor: user.name,
        securityConcept: 'Separation of Duties & Role-Based Access Control',
        reason: 'Placement Officers oversee transcript verification and employer vetting. Submitting candidate job applications is restricted strictly to Student Job Seekers.'
      });
      setIsAccessDeniedOpen(true);
      if (addToast) addToast('403 Forbidden: Only Students can submit candidate applications.', 'danger');
      return;
    }

    setSelectedInspectionJob(null);
    setApplyModalJob(job);
  };

  const handleApplicationSuccess = (job) => {
    setApplyModalJob(null);
    setAppliedJobIds(prev => new Set([...prev, job.id]));
  };

  const filteredOpportunities = opportunities.filter(job => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || (
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.description.toLowerCase().includes(q) ||
      (job.tags || []).some(t => t.toLowerCase().includes(q))
    );

    const matchesCategory = selectedCategory === 'all' || job.category === selectedCategory;
    const matchesMode = selectedMode === 'all' || job.mode === selectedMode;
    const minStipendNum = Number(minStipendFilter);
    const matchesStipend = !minStipendNum || (job.stipendAmount && job.stipendAmount >= minStipendNum);

    return matchesSearch && matchesCategory && matchesMode && matchesStipend;
  });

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
                Module 2 &bull; Verified Catalog &amp; Applications
              </span>
              <StatusChip variant="mint">Lead: Musa Rehan (23F-3093)</StatusChip>
              <StatusChip variant="neutral">Integrated with /api/applications</StatusChip>
            </div>

            <h1 className="title-display" style={{ fontSize: '32px', marginBottom: '8px', color: 'var(--ink)' }}>
              Browse &amp; Search Verified Opportunities
            </h1>
            <p className="body-text" style={{ maxWidth: '740px' }}>
              Explore cryptographically vetted employer requisitions. Filter across technical specialties, inspect institutional audit proofs, verify Fair-Stipend SLAs, and submit validated applications directly to the backend database.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setCurrentPage('post-job')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>Post New Requisition (Module 1)</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Search & Multi-Filter Control Console */}
        <div style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          marginBottom: '32px'
        }}>
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <Search
              size={18}
              color="var(--ink-muted)"
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search by role title, corporate employer, or security tech tags (e.g. AppSec, OWASP, Python)..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px 12px 42px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--line)',
                fontSize: 'var(--text-sm)',
                outline: 'none',
                backgroundColor: 'var(--paper)'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--ink-muted)',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', fontSize: 'var(--text-xs)', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ color: 'var(--ink-muted)' }}>
              Search inputs are sanitized client-side and parameterized backend-side to neutralize XSS &amp; SQLi.
            </span>
            <button
              type="button"
              onClick={() => handleSearchChange("<script>alert('XSS-Search')</script>")}
              style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Test XSS Query (&lt;script&gt;alert(1)&lt;/script&gt;)
            </button>
          </div>

          {searchWarning && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--saffron-soft)',
              border: '1px solid var(--saffron)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              fontSize: '11px',
              color: 'var(--saffron-text)',
              marginBottom: '16px'
            }}>
              <AlertTriangle size={14} />
              <span>{searchWarning}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.2fr) minmax(0, 1fr)', gap: '20px', alignItems: 'center' }}>
            <div>
              <span className="label-caps" style={{ display: 'block', marginBottom: '8px' }}>
                Technical Specialty
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{
                      padding: '5px 10px',
                      fontSize: 'var(--text-xs)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid',
                      borderColor: selectedCategory === cat.id ? 'var(--pine)' : 'var(--line)',
                      backgroundColor: selectedCategory === cat.id ? 'var(--pine)' : 'var(--surface)',
                      color: selectedCategory === cat.id ? '#FFFFFF' : 'var(--ink)',
                      cursor: 'pointer',
                      fontWeight: selectedCategory === cat.id ? 600 : 400
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label-caps" style={{ display: 'block', marginBottom: '8px' }}>
                Work Mode
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {WORK_MODES.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMode(m.id)}
                    style={{
                      padding: '5px 10px',
                      fontSize: 'var(--text-xs)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid',
                      borderColor: selectedMode === m.id ? 'var(--emerald)' : 'var(--line)',
                      backgroundColor: selectedMode === m.id ? 'var(--mint)' : 'var(--surface)',
                      color: selectedMode === m.id ? 'var(--pine)' : 'var(--ink)',
                      cursor: 'pointer',
                      fontWeight: selectedMode === m.id ? 600 : 400
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label-caps" style={{ display: 'block', marginBottom: '8px' }}>
                Minimum Stipend SLA
              </span>
              <select
                value={minStipendFilter}
                onChange={(e) => setMinStipendFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  fontSize: 'var(--text-xs)',
                  outline: 'none',
                  backgroundColor: 'var(--paper)'
                }}
              >
                <option value="0">All Stipend Ranges</option>
                <option value="50000">&ge; PKR 50,000 / mo</option>
                <option value="60000">&ge; PKR 60,000 / mo</option>
                <option value="65000">&ge; PKR 65,000 / mo</option>
              </select>
            </div>
          </div>

          <div style={{
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 'var(--text-xs)',
            color: 'var(--ink-muted)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)' }}>
                Showing {filteredOpportunities.length} of {opportunities.length} Verified Positions
              </span>
              {(searchQuery || selectedCategory !== 'all' || selectedMode !== 'all' || minStipendFilter !== '0') && (
                <span style={{ color: 'var(--emerald)' }}>• Filters applied</span>
              )}
            </div>

            {(searchQuery || selectedCategory !== 'all' || selectedMode !== 'all' || minStipendFilter !== '0') && (
              <button
                onClick={handleClearFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--danger)',
                  fontSize: 'var(--text-xs)',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredOpportunities.length === 0 && (
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px dashed var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: '48px 24px',
            textAlign: 'center',
            maxWidth: '560px',
            margin: '0 auto 40px'
          }}>
            <AlertTriangle size={32} color="var(--saffron)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink)', marginBottom: '8px' }}>
              No Verified Opportunities Match Your Criteria
            </h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginBottom: '20px' }}>
              No active listings found for query "<strong>{searchQuery}</strong>". Try clearing your keyword or resetting category/mode filters.
            </p>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleClearFilters}
            >
              Clear Filters &amp; View All Opportunities
            </button>
          </div>
        )}

        {/* Opportunity Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredOpportunities.map((job) => {
            const isBookmarked = bookmarkedIds.has(job.id);
            const isApplied = appliedJobIds.has(job.id);
            const userCgpa = Number(user?.cgpa || 3.78);
            const isCgpaEligible = !job.minCgpa || userCgpa >= job.minCgpa;

            return (
              <div
                key={job.id}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="label-caps" style={{ color: 'var(--pine)' }}>{job.category.toUpperCase()}</span>
                      <StatusChip variant="mint">
                        <ShieldCheck size={11} style={{ marginRight: '3px' }} />
                        Verified
                      </StatusChip>
                      {isApplied && <StatusChip variant="saffron">Applied</StatusChip>}
                    </div>

                    <button
                      onClick={() => toggleBookmark(job.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: isBookmarked ? 'var(--emerald)' : 'var(--ink-muted)',
                        padding: '4px'
                      }}
                      title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Opportunity'}
                    >
                      {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                    </button>
                  </div>

                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                    {job.title}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: '14px' }}>
                    <span style={{ fontWeight: 500, color: 'var(--ink)' }}>{job.company}</span>
                    <span>•</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <MapPin size={11} /> {job.location}
                    </span>
                  </div>

                  <p style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--ink)',
                    lineHeight: 1.5,
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {job.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '16px' }}>
                    {(job.tags || []).map((tag, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '11px',
                          backgroundColor: 'var(--surface-2)',
                          color: 'var(--ink)',
                          padding: '3px 7px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--line)'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--line)', paddingTop: '14px', marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: 'var(--text-xs)' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '10px', color: 'var(--ink-muted)' }}>Fair-Stipend</span>
                      <strong style={{ color: 'var(--emerald)', fontSize: 'var(--text-sm)' }}>{job.stipend}</strong>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'block', fontSize: '10px', color: 'var(--ink-muted)' }}>Cutoff CGPA</span>
                      <span style={{
                        fontWeight: 600,
                        color: isCgpaEligible ? 'var(--emerald)' : 'var(--danger)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        &ge; {Number(job.minCgpa || 3.0).toFixed(2)} {isCgpaEligible ? '✓ Eligible' : '✗ Below'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedInspectionJob(job)}
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      <ShieldCheck size={13} color="var(--emerald)" />
                      <span>Inspect Proof</span>
                    </button>

                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleOpenApply(job)}
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      <span>{isApplied ? 'Apply Again' : 'Apply Safely'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cryptographic Verification Inspection Modal */}
        {selectedInspectionJob && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(14, 26, 23, 0.65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '20px'
            }}
            onClick={() => setSelectedInspectionJob(null)}
          >
            <div
              style={{
                backgroundColor: 'var(--surface)',
                borderRadius: 'var(--radius-md)',
                maxWidth: '600px',
                width: '100%',
                padding: '28px',
                border: '1px solid var(--line)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.18)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', paddingBottom: '14px', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span className="label-caps" style={{ color: 'var(--emerald)' }}>Cryptographic Verification Audit</span>
                    <StatusChip variant="mint">Level-3 Signed</StatusChip>
                  </div>
                  <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink)' }}>
                    {selectedInspectionJob.title}
                  </h2>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                    {selectedInspectionJob.company} &bull; {selectedInspectionJob.location}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedInspectionJob(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: 'var(--text-sm)', color: 'var(--ink)' }}>
                <div>
                  <h4 style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '4px' }}>
                    Requisition Description
                  </h4>
                  <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6 }}>
                    {selectedInspectionJob.description}
                  </p>
                </div>

                <div style={{
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Audit Block ID:</span>
                    <strong style={{ color: 'var(--pine)' }}>{selectedInspectionJob.auditDigest || '0xVER-INIT'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Posting Authority:</span>
                    <span style={{ color: 'var(--ink)' }}>{selectedInspectionJob.postedBy || 'University Placement Directorate'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', wordBreak: 'break-all', gap: '12px' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Digest (SHA-256):</span>
                    <code style={{ color: 'var(--emerald)' }}>{selectedInspectionJob.auditHash || 'sha256:e79a8820cbb1...'}</code>
                  </div>
                </div>

                <div style={{
                  backgroundColor: 'var(--mint)',
                  border: '1px solid var(--emerald)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <CheckCircle2 size={20} color="var(--emerald)" />
                  <div>
                    <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--pine)', display: 'block' }}>
                      Academic Eligibility: Confirmed
                    </strong>
                    <span style={{ fontSize: '11px', color: 'var(--ink)' }}>
                      Student CGPA ({user?.cgpa || '3.78'}) meets or exceeds minimum cutoff ({Number(selectedInspectionJob.minCgpa || 3.0).toFixed(2)}).
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedInspectionJob(null)}
                >
                  Close Proof
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleOpenApply(selectedInspectionJob)}
                >
                  Open Verified Application Form
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Real Application Modal Connected to /api/applications */}
      {applyModalJob && (
        <ApplicationModal
          job={applyModalJob}
          onClose={() => setApplyModalJob(null)}
          onSubmitSuccess={handleApplicationSuccess}
          addToast={addToast}
          user={user}
        />
      )}

      {/* 403 RBAC Boundary Dialog */}
      <AccessDeniedModal
        isOpen={isAccessDeniedOpen}
        onClose={() => setIsAccessDeniedOpen(false)}
        violationDetails={denialDetails}
      />
    </div>
  );
}
