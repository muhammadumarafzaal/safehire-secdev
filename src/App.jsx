import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PostOpportunityModule from './pages/PostOpportunityModule';
import BrowseOpportunitiesModule from './pages/BrowseOpportunitiesModule';
import AuditDrawer from './components/AuditDrawer';
import Toast from './components/Toast';
import { INITIAL_OPPORTUNITIES } from './data/opportunitiesData';
import { clearAuthSession, getAuthToken, api } from './services/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'login' | 'dashboard' | 'post-job' | 'browse-jobs'
  // Security-first default: start unauthenticated unless a valid JWT exists and verifies via /api/auth/me
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [selectedAuditRecord, setSelectedAuditRecord] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Shared opportunities state across Module 1, Module 2, and Officer Console
  const [opportunities, setOpportunities] = useState(INITIAL_OPPORTUNITIES);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const refreshOpportunities = useCallback(async () => {
    try {
      const data = await api.getOpportunities();
      if (Array.isArray(data) && data.length > 0) {
        setOpportunities(data);
      }
    } catch (err) {
      console.warn('Unable to refresh opportunities:', err.message);
    }
  }, []);

  const handleAddOpportunity = (newJob) => {
    setOpportunities(prev => [newJob, ...prev.filter(j => j.id !== newJob.id)]);
  };

  const handleUpdateOpportunity = (updatedJob) => {
    setOpportunities(prev => prev.map(j => (j.id === updatedJob.id ? updatedJob : j)));
  };

  const handleDeleteOpportunity = (deletedId) => {
    setOpportunities(prev => prev.filter(j => j.id !== deletedId));
  };

  const openAuditDrawer = (record = null) => {
    setSelectedAuditRecord(record);
    setIsAuditOpen(true);
  };

  // Verify existing JWT token against /api/auth/me on initial mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    api.getCurrentUser()
      .then(profile => {
        if (profile) setUser(profile);
        else clearAuthSession();
      })
      .catch(() => {
        clearAuthSession();
        setUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  // Load live opportunities from backend on mount
  useEffect(() => {
    refreshOpportunities();
  }, [refreshOpportunities]);

  // Protected Route Guardrail (Dashboard and Module 1 Post Opportunity require authentication)
  useEffect(() => {
    if (!authChecked) return;
    if ((currentPage === 'dashboard' || currentPage === 'post-job') && !user) {
      setCurrentPage('login');
      addToast('Authentication Required: Please sign in to access protected portal operations.', 'warning');
    }
  }, [currentPage, user, authChecked, addToast]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setCurrentPage('login');
    addToast('Signed out successfully. JWT revoked on server and browser session purged.', 'info');
  };

  return (
    <div className="app-root">
      {/* Pine Navigation Bar with Module 1 & Module 2 Access */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Pages */}
      {currentPage === 'home' && (
        <HomePage
          setCurrentPage={setCurrentPage}
          onOpenAudit={() => openAuditDrawer(null)}
          user={user}
          opportunitiesCount={opportunities.length}
        />
      )}

      {currentPage === 'login' && (
        <LoginPage
          setCurrentPage={setCurrentPage}
          setUser={setUser}
          addToast={addToast}
        />
      )}

      {currentPage === 'dashboard' && (
        <DashboardPage
          user={user}
          onOpenAudit={openAuditDrawer}
          onLogout={handleLogout}
          addToast={addToast}
          setCurrentPage={setCurrentPage}
          opportunities={opportunities}
          onUpdateOpportunity={handleUpdateOpportunity}
          onDeleteOpportunity={handleDeleteOpportunity}
          onRefreshOpportunities={refreshOpportunities}
        />
      )}

      {/* Module 1: Post Verified Opportunity (Muhammad Umar Afzaal - 23F-3106) */}
      {currentPage === 'post-job' && (
        <PostOpportunityModule
          onAddOpportunity={handleAddOpportunity}
          onUpdateOpportunity={handleUpdateOpportunity}
          onDeleteOpportunity={handleDeleteOpportunity}
          recentPostings={opportunities}
          setCurrentPage={setCurrentPage}
          addToast={addToast}
          user={user}
        />
      )}

      {/* Module 2: Browse & Search Verified Opportunities (Musa Rehan - 23F-3093) */}
      {currentPage === 'browse-jobs' && (
        <BrowseOpportunitiesModule
          opportunities={opportunities}
          setCurrentPage={setCurrentPage}
          addToast={addToast}
          user={user}
        />
      )}

      {/* Editorial Footer */}
      <Footer setCurrentPage={setCurrentPage} />

      {/* Verifiable Audit Log Drawer */}
      <AuditDrawer
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        record={selectedAuditRecord}
        user={user}
      />

      {/* Quiet Toast Stack */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
