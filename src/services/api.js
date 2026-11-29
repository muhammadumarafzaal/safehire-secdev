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
    const offlineErr = new Error('Backend server is unreachable (offline mode).');
    offlineErr.isNetworkOffline = true;
    offlineErr.isApiError = false;
    throw offlineErr;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    // Static hosts (GitHub Pages / Vite without backend) return HTML 404 or 502 proxy errors
    const err = new Error(text || `Backend unavailable (HTTP ${response.status})`);
    err.status = response.status;
    err.isNetworkOffline = response.status >= 502 || text.includes('<!DOCTYPE') || text.includes('<html') || text === '';
    err.isApiError = !err.isNetworkOffline;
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
      return [];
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
      return [];
    }
  }
};
