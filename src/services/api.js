/**
 * SafeHire Centralized API Service Layer
 * Distinguishes real backend security/validation rejections (isApiError) from
 * true offline static-hosting unreachability (isNetworkOffline).
 *
 * Developers:
 * - Muhammad Umar Afzaal (23F-3106) — Module 1 & Auth Integration
 * - Musa Rehan (23F-3093) — Module 2 Integration
 */

import { INITIAL_OPPORTUNITIES } from '../data/opportunitiesData';
import { DEMO_USERS, INITIAL_VERIFICATION_QUEUE, INITIAL_COMPANY_VETTING } from '../data/demoUsers';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_STORAGE_KEY = 'safehire_jwt_token';

// Detect static-only public hosting (e.g. Vercel / GitHub Pages) when no VITE_API_URL backend is configured
const IS_STATIC_DEMO_ONLY =
  typeof window !== 'undefined' &&
  !import.meta.env.VITE_API_URL &&
  /\.(vercel\.app|github\.io)$/i.test(window.location.hostname);

function makeOfflineError(message = 'Backend server is running in static offline mode.') {
  const err = new Error(message);
  err.isNetworkOffline = true;
  err.isApiError = false;
  return err;
}

// Memory / Session storage for JWT token only (no passwords stored in browser storage)
let inMemoryJwtToken = sessionStorage.getItem(TOKEN_STORAGE_KEY) || null;

export const setAuthToken = (token) => {
  inMemoryJwtToken = token;
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export const getAuthToken = () => inMemoryJwtToken;

export const clearAuthSession = () => {
  inMemoryJwtToken = null;
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
};

/**
 * Standard HTTP Fetch Wrapper with Authentication & Error Classification
 */
async function fetchWithAuth(endpoint, options = {}) {
  if (IS_STATIC_DEMO_ONLY) {
    throw makeOfflineError();
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (inMemoryJwtToken) {
    headers['Authorization'] = `Bearer ${inMemoryJwtToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch (networkErr) {
    throw makeOfflineError('Backend server is unreachable (offline mode).');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    // Non-JSON responses (e.g., static CDN 404 text/html or proxy 502) indicate backend API is absent
    const text = await response.text();
    const err = makeOfflineError(text || `Backend unavailable (HTTP ${response.status})`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();

  if (!response.ok) {
    const errorMsg = (data && data.message) || (data && data.error) || `HTTP error ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    error.isApiError = true;
    error.isNetworkOffline = false;
    throw error;
  }

  return data;
}

export const api = {
  async getHealth() {
    try {
      return await fetchWithAuth('/health');
    } catch {
      return { status: 'offline', message: 'Backend running in static fallback mode.' };
    }
  },

  // Authentication & Session Lifecycle
  async login(email, password) {
    try {
      const result = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (result.token) {
        setAuthToken(result.token);
      }
      return result;
    } catch (err) {
      if (err.isApiError) {
        throw err;
      }

      // Static GitHub Pages fallback ONLY when backend is truly offline
      const normalized = (email || '').trim().toLowerCase();
      if (normalized === DEMO_USERS.student.email && password === 'SafeHire#2026!Sec') {
        const mockToken = 'mock_jwt_student_' + Date.now();
        setAuthToken(mockToken);
        return { token: mockToken, user: DEMO_USERS.student, fallback: true };
      }
      if (normalized === DEMO_USERS.student2.email && password === 'MusaHire#2026!Sec') {
        const mockToken = 'mock_jwt_student2_' + Date.now();
        setAuthToken(mockToken);
        return { token: mockToken, user: DEMO_USERS.student2, fallback: true };
      }
      if (normalized === DEMO_USERS.officer.email && password === 'Officer#2026!Safe') {
        const mockToken = 'mock_jwt_officer_' + Date.now();
        setAuthToken(mockToken);
        return { token: mockToken, user: DEMO_USERS.officer, fallback: true };
      }
      throw new Error('Invalid email or password credentials.');
    }
  },

  async logout() {
    const token = getAuthToken();
    try {
      if (token && !token.startsWith('mock_jwt_')) {
        await fetchWithAuth('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Clear local session regardless of offline state
    } finally {
      clearAuthSession();
    }
  },

  async getCurrentUser() {
    const token = getAuthToken();
    if (!token) return null;
    if (token.startsWith('mock_jwt_officer_')) return DEMO_USERS.officer;
    if (token.startsWith('mock_jwt_student2_')) return DEMO_USERS.student2;
    if (token.startsWith('mock_jwt_student_')) return DEMO_USERS.student;

    const res = await fetchWithAuth('/auth/me');
    return res.user;
  },

  async getOwnPii() {
    try {
      return await fetchWithAuth('/auth/pii');
    } catch (err) {
      if (err.isApiError) throw err;
      return {
        phone: '+92 300 1234567',
        maskedPhone: '+92 3•• ••• ••21',
        cnic: '35201-1234567-1',
        maskedCnic: '35201-•••••••-7'
      };
    }
  },

  // Module 1: Opportunities (Muhammad Umar Afzaal)
  async getOpportunities(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetchWithAuth(`/opportunities${query ? `?${query}` : ''}`);
      return res.data;
    } catch (err) {
      if (err.isApiError) throw err;
      return INITIAL_OPPORTUNITIES;
    }
  },

  async createOpportunity(opportunityData) {
    const res = await fetchWithAuth('/opportunities', {
      method: 'POST',
      body: JSON.stringify(opportunityData)
    });
    return res.data;
  },

  async updateOpportunity(id, opportunityData) {
    const res = await fetchWithAuth(`/opportunities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(opportunityData)
    });
    return res.data;
  },

  async deleteOpportunity(id) {
    return await fetchWithAuth(`/opportunities/${id}`, {
      method: 'DELETE'
    });
  },

  // Module 2: Applications & Selective Disclosure (Musa Rehan)
  async getApplications() {
    try {
      const res = await fetchWithAuth('/applications');
      return res.data;
    } catch (err) {
      if (err.isApiError) throw err;
      const app101 = {
        id: 'APP-101',
        jobId: 'JOB-01',
        jobTitle: 'Junior Cloud & AppSec Intern',
        company: 'Systems Limited',
        studentId: 'user-student-01',
        studentName: 'Muhammad Umar Afzaal',
        studentEmail: 'm.•••••@nu.edu.pk',
        rollNo: '23F-3106',
        notes: 'Applying with verified FAST-NUCES academic credentials. Familiar with OWASP Top 10.',
        resumeFileName: 'Umar_Afzaal_Resume.pdf',
        resumeFileSize: 184320,
        status: 'interview_offered',
        contactRevealed: false,
        appliedAt: '2026-10-04'
      };
      const app102 = {
        id: 'APP-102',
        jobId: 'JOB-02',
        jobTitle: 'Full-Stack Developer Intern',
        company: 'Afiniti Pakistan',
        studentId: 'user-student-02',
        studentName: 'Musa Rehan',
        studentEmail: 'm.•••••@nu.edu.pk',
        rollNo: '23F-3093',
        notes: 'Experienced with secure FastAPI services, JWT authentication, and React interfaces.',
        resumeFileName: 'Musa_Rehan_CV.pdf',
        resumeFileSize: 198400,
        status: 'submitted',
        contactRevealed: false,
        appliedAt: '2026-10-05'
      };
      if (inMemoryJwtToken && inMemoryJwtToken.startsWith('mock_jwt_student2_')) return [app102];
      if (inMemoryJwtToken && inMemoryJwtToken.startsWith('mock_jwt_student_')) return [{ ...app101, studentEmail: 'm.umar@nu.edu.pk' }];
      return [app101, app102];
    }
  },

  async submitApplication(appData) {
    const res = await fetchWithAuth('/applications', {
      method: 'POST',
      body: JSON.stringify(appData)
    });
    return res.data;
  },

  async offerInterview(applicationId) {
    const res = await fetchWithAuth(`/applications/${applicationId}/offer`, {
      method: 'PATCH'
    });
    return res.data;
  },

  async acceptInterviewOffer(applicationId) {
    const res = await fetchWithAuth(`/applications/${applicationId}/accept`, {
      method: 'PATCH'
    });
    return res.data;
  },

  async withdrawApplication(applicationId) {
    return await fetchWithAuth(`/applications/${applicationId}`, {
      method: 'DELETE'
    });
  },

  // Module 2: Academic Verifications (Musa Rehan)
  async getVerifications() {
    try {
      const res = await fetchWithAuth('/verifications');
      return res.data;
    } catch (err) {
      if (err.isApiError) throw err;
      if (inMemoryJwtToken && inMemoryJwtToken.startsWith('mock_jwt_student2_')) {
        return INITIAL_VERIFICATION_QUEUE.filter(v => v.rollNo === '23F-3093');
      }
      if (inMemoryJwtToken && inMemoryJwtToken.startsWith('mock_jwt_student_')) {
        return INITIAL_VERIFICATION_QUEUE.filter(v => v.rollNo === '23F-3106');
      }
      return INITIAL_VERIFICATION_QUEUE;
    }
  },

  async signVerification(id) {
    const res = await fetchWithAuth(`/verifications/${id}/sign`, {
      method: 'POST'
    });
    return res.data;
  },

  // Corporate Partner Vetting & Audit Ledger
  async getCompanies() {
    try {
      const res = await fetchWithAuth('/companies');
      return res.data;
    } catch (err) {
      if (err.isApiError) throw err;
      return INITIAL_COMPANY_VETTING;
    }
  },

  async updateCompanyStatus(id, status) {
    const res = await fetchWithAuth(`/companies/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return res.data;
  },

  async getAuditLogs() {
    try {
      const res = await fetchWithAuth('/audit-logs');
      return res.data;
    } catch (err) {
      if (err.isApiError) throw err;
      return [
        { id: 1, blockHash: '0x8F22A', action: 'TRANSCRIPT_CRYPTOGRAPHICALLY_SIGNED', performedBy: 'Dr. Tariq Mahmood', role: 'placement_officer', targetId: 'REQ-3106', details: 'Signed transcript for Muhammad Umar Afzaal (23F-3106)', timestamp: '2026-09-30 16:42:10' },
        { id: 2, blockHash: '0xDM-MASK-001', action: 'DATA_MINIMIZATION_MASK_ENFORCED', performedBy: 'SafeHire Security Guardrail', role: 'system', targetId: 'APP-101', details: 'Candidate contact PII masked pending mutual consent', timestamp: '2026-10-05 11:20:04' }
      ];
    }
  }
};
