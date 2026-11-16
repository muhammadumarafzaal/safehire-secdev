/**
 * SafeHire Centralized API Service Layer
 * Activity 6 Frontend-Backend Integration with Resilient Fallback
 *
 * Developers:
 * - Muhammad Umar Afzaal (23F-3106) — Module 1 Integration
 * - Musa Rehan (23F-3093) — Module 2 Integration
 */

import { INITIAL_OPPORTUNITIES } from '../data/opportunitiesData';
import { DEMO_USERS, INITIAL_VERIFICATION_QUEUE } from '../data/demoUsers';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Memory / Session storage for JWT token (No passwords stored in storage - Task 4)
let inMemoryJwtToken = sessionStorage.getItem('safehire_jwt_token') || null;

export const setAuthToken = (token) => {
  inMemoryJwtToken = token;
  if (token) {
    sessionStorage.setItem('safehire_jwt_token', token);
  } else {
    sessionStorage.removeItem('safehire_jwt_token');
  }
};

export const getAuthToken = () => inMemoryJwtToken;

export const clearAuthSession = () => {
  inMemoryJwtToken = null;
  sessionStorage.removeItem('safehire_jwt_token');
};

/**
 * Standard HTTP Fetch Wrapper with Authentication & Error Handling
 */
async function fetchWithAuth(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (inMemoryJwtToken) {
    headers['Authorization'] = `Bearer ${inMemoryJwtToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = (data && data.message) || (data && data.error) || `HTTP error ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // System Health
  async getHealth() {
    try {
      return await fetchWithAuth('/health');
    } catch (err) {
      return { status: 'offline', message: 'Backend running in static fallback mode.' };
    }
  },

  // Authentication (Task 4)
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
      // Offline fallback for classroom demonstration when backend is not started
      console.warn('Backend login unavailable, evaluating against local store:', err.message);
      const studentMatch = email.toLowerCase() === DEMO_USERS.student.email.toLowerCase() && password === DEMO_USERS.student.password;
      const officerMatch = email.toLowerCase() === DEMO_USERS.officer.email.toLowerCase() && password === DEMO_USERS.officer.password;

      if (studentMatch) {
        const mockToken = 'mock_jwt_student_' + Date.now();
        setAuthToken(mockToken);
        return { token: mockToken, user: DEMO_USERS.student, fallback: true };
      }
      if (officerMatch) {
        const mockToken = 'mock_jwt_officer_' + Date.now();
        setAuthToken(mockToken);
        return { token: mockToken, user: DEMO_USERS.officer, fallback: true };
      }
      throw new Error('Invalid email or password credentials.');
    }
  },

  // Module 1: Opportunities (Muhammad Umar Afzaal)
  async getOpportunities(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetchWithAuth(`/opportunities${query ? `?${query}` : ''}`);
      return res.data;
    } catch (err) {
      console.warn('Backend opportunities unavailable, using initial catalog:', err.message);
      return INITIAL_OPPORTUNITIES;
    }
  },

  async createOpportunity(opportunityData) {
    try {
      const res = await fetchWithAuth('/opportunities', {
        method: 'POST',
        body: JSON.stringify(opportunityData)
      });
      return res.data;
    } catch (err) {
      console.warn('Backend createOpportunity unavailable, returning fallback payload:', err.message);
      throw err;
    }
  },

  async deleteOpportunity(id) {
    return await fetchWithAuth(`/opportunities/${id}`, {
      method: 'DELETE'
    });
  },

  // Module 2: Applications & Verifications (Musa Rehan)
  async submitApplication(appData) {
    try {
      const res = await fetchWithAuth('/applications', {
        method: 'POST',
        body: JSON.stringify(appData)
      });
      return res.data;
    } catch (err) {
      console.warn('Backend submitApplication unavailable:', err.message);
      throw err;
    }
  },

  async getVerifications() {
    try {
      const res = await fetchWithAuth('/verifications');
      return res.data;
    } catch (err) {
      console.warn('Backend verifications unavailable, using initial queue:', err.message);
      return INITIAL_VERIFICATION_QUEUE;
    }
  },

  async signVerification(id) {
    try {
      const res = await fetchWithAuth(`/verifications/${id}/sign`, {
        method: 'POST'
      });
      return res.data;
    } catch (err) {
      console.warn('Backend signVerification unavailable:', err.message);
      throw err;
    }
  }
};
