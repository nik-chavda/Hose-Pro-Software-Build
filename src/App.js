import React, { useState, useEffect, useContext } from 'react';
import './App.css';
import { UserContext } from './context/UserContext';
import { USER_ROLES, STORAGE_KEYS, MODULES, PERMISSIONS } from './constants';
import { NotificationService } from './services';
import ErrorBoundary from './components/ErrorBoundary';
import UpdateBanner from './components/UpdateBanner';
import Login from './components/Login';
import HoseDrawingConfig from './components/HoseDrawingConfig';
import AdminConfig from './components/AdminConfig';
import DrawingEditor from './components/DrawingEditor';
import UserManagement from './components/UserManagement';
import PricingRules from './components/PricingRules'; // Import PricingRules
import HoseLibrary from './components/HoseLibrary';
import Reports from './components/Reports';
import Drawings from './components/Drawings';

function App() {
  const [activeModule, setActiveModule] = useState(MODULES.DASHBOARD);
  const [activeModuleData, setActiveModuleData] = useState(null);

  const handleNavigate = (module, data = null) => {
    setActiveModule(module);
    setActiveModuleData(data);
  };
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { currentUser, isAuthenticated, logout } = useContext(UserContext); // Use Context
  const [lastRefresh, setLastRefresh] = useState(null);

  // Mock data for summary metrics
  const [summaryMetrics, setSummaryMetrics] = useState({
    totalHoses: 0,
    pendingApprovals: 0,
    activeDrawings: 0,
    approvedThisWeek: 0
  });

  // Mock data for dashboard cards
  const [dashboardCards, setDashboardCards] = useState([
    { id: 'library', name: 'Hose Library', complete: 0, total: 0, icon: '📚' },
    { id: 'drawings', name: 'My Drawings', complete: 0, total: 0, icon: '✏️' },
    { id: 'reports', name: 'Reports', complete: 0, total: 0, icon: '📊' }
  ]);

  // Notification cleanup
  useEffect(() => {
    NotificationService.initPeriodicCleanup();
  }, []);

  const handleLogout = () => {
    logout();
    setActiveModule(MODULES.DASHBOARD);
  };

  // Check if user has permission for a module
  const hasPermission = (module) => {
    if (!currentUser) return false;

    const { role } = currentUser;

    // Super Admin has access to everything
    if (role === USER_ROLES.SUPER_ADMIN) return true;

    // Admin permissions
    if (role === USER_ROLES.ADMIN) {
      return ![PERMISSIONS.USER_MANAGEMENT].includes(module); // Cannot manage users (only super admin)
    }

    // Designer permissions
    if (role === USER_ROLES.DESIGNER) {
      return [MODULES.DASHBOARD, MODULES.DRAWINGS, MODULES.LIBRARY, MODULES.TEMPLATES, MODULES.HOSE_CONFIG].includes(module);
    }

    // Collaborator permissions (read-only mostly)
    if (role === USER_ROLES.COLLABORATOR) {
      return [MODULES.DASHBOARD, MODULES.LIBRARY].includes(module);
    }

    return false;
  };

  // Fetch summary data (in a real app, this would come from IPC calls)
  useEffect(() => {
    // Function to load and calculate metrics
    const loadDashboardData = () => {
      // Load real data from localStorage
      const approvedHoses = JSON.parse(localStorage.getItem('approvedHoses') || '[]');
      const hoseDrawings = JSON.parse(localStorage.getItem('hoseDrawings') || '[]');
      const currentUserData = JSON.parse(localStorage.getItem('currentUser') || '{}');

      // Calculate metrics
      const pendingApprovals = hoseDrawings.filter(d => d.status === 'PENDING_APPROVAL').length;
      const myDrawings = hoseDrawings.filter(d => d.createdBy === currentUserData.id).length;
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const approvedThisWeek = hoseDrawings.filter(d =>
        d.status === 'APPROVED' &&
        d.approvedAt &&
        new Date(d.approvedAt) > weekAgo
      ).length;

      setSummaryMetrics({
        totalHoses: approvedHoses.length,
        pendingApprovals,
        activeDrawings: myDrawings,
        approvedThisWeek
      });

      // Update dashboard cards with real data
      setDashboardCards([
        {
          id: 'library',
          name: 'Hose Library',
          complete: approvedHoses.length,
          total: approvedHoses.length,
          icon: '📚',
          description: 'Approved hoses ready to use'
        },
        {
          id: 'drawings',
          name: 'My Drawings',
          complete: hoseDrawings.filter(d => d.createdBy === currentUserData.id && d.status === 'DRAFT').length,
          total: myDrawings,
          icon: '✏️',
          description: 'Your hose configurations'
        },
        {
          id: 'reports',
          name: 'Reports',
          complete: pendingApprovals,
          total: hoseDrawings.filter(d => d.status !== 'DRAFT').length,
          icon: '📊',
          description: 'Approval queue & submissions'
        }
      ]);

      // Set last refresh time
      setLastRefresh(new Date());
    };

    // Initial load
    loadDashboardData();

    // Auto-refresh every 5 seconds when dashboard is active
    let refreshInterval;
    if (activeModule === 'dashboard') {
      refreshInterval = setInterval(loadDashboardData, 5000);
    }

    // Listen for custom dashboard refresh event
    const handleDashboardRefresh = () => {
      loadDashboardData();
    };
    window.addEventListener('dashboardRefresh', handleDashboardRefresh);

    // Listen for storage events (changes from other tabs/windows)
    const handleStorageChange = (e) => {
      if (['approvedHoses', 'hoseDrawings'].includes(e.key)) {
        loadDashboardData();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Cleanup
    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
      window.removeEventListener('dashboardRefresh', handleDashboardRefresh);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, activeModule]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCardClick = (cardId) => {
    console.log(`Clicked on card: ${cardId}`);
    // Navigate to the respective module
    setActiveModule(cardId);
  };

  // Custom error fallback for modules
  const ModuleErrorFallback = ({ error, resetError }) => (
    <div style={{
      padding: '40px',
      textAlign: 'center',
      background: '#fff',
      borderRadius: '8px',
      margin: '20px'
    }}>
      <h2 style={{ color: '#dc3545', marginBottom: '16px' }}>⚠️ Module Error</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        This module encountered an error. Please try again or navigate to another module.
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button onClick={resetError} className="btn-primary" style={{
          padding: '10px 24px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer'
        }}>
          Try Again
        </button>
        <button onClick={() => setActiveModule(MODULES.DASHBOARD)} className="btn-secondary" style={{
          padding: '10px 24px',
          background: '#e9ecef',
          color: '#495057',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer'
        }}>
          Go to Dashboard
        </button>
      </div>
    </div>
  );

  const renderMainContent = () => {
    switch (activeModule) {
      case MODULES.DASHBOARD:
        return (
          <main className="dashboard-content">
            {/* Quick Stats */}
            <div className="quick-stats">
              <div className="stat-card">
                <div className="stat-icon">📚</div>
                <div className="stat-info">
                  <span className="stat-value">{summaryMetrics.totalHoses}</span>
                  <span className="stat-label">Total Hoses</span>
                </div>
              </div>
              <div className="stat-card pending">
                <div className="stat-icon">⏳</div>
                <div className="stat-info">
                  <span className="stat-value">{summaryMetrics.pendingApprovals}</span>
                  <span className="stat-label">Pending Approvals</span>
                </div>
              </div>
              <div className="stat-card active">
                <div className="stat-icon">✏️</div>
                <div className="stat-info">
                  <span className="stat-value">{summaryMetrics.activeDrawings}</span>
                  <span className="stat-label">My Drawings</span>
                </div>
              </div>
              <div className="stat-card approved">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <span className="stat-value">{summaryMetrics.approvedThisWeek}</span>
                  <span className="stat-label">Approved This Week</span>
                </div>
              </div>
            </div>

            {/* Module Cards */}
            <h3 className="section-title">Quick Access</h3>
            <div className="cards-grid">
              {dashboardCards.map(card => (
                <div
                  key={card.id}
                  className="dashboard-card"
                  onClick={() => handleCardClick(card.id)}
                >
                  <div className="card-icon">{card.icon}</div>
                  <div className="card-content">
                    <h4>{card.name}</h4>
                    <p className="card-description">{card.description}</p>
                    <div className="card-stats">
                      <span className="count">{card.complete}</span>
                      <span className="separator">/</span>
                      <span className="total">{card.total}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        );
      case MODULES.DRAWINGS:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <Drawings setActiveModule={handleNavigate} initialData={activeModuleData} />
          </ErrorBoundary>
        );
      case MODULES.HOSE_CONFIG:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <HoseDrawingConfig
              initialData={activeModuleData}
              onNavigate={handleNavigate}
            />
          </ErrorBoundary>
        );
      case MODULES.LIBRARY:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <HoseLibrary />
          </ErrorBoundary>
        );
      case MODULES.TEMPLATES:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <DrawingEditor />
          </ErrorBoundary>
        );
      case MODULES.REPORTS:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <Reports />
          </ErrorBoundary>
        );
      case MODULES.PRICING:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <PricingRules />
          </ErrorBoundary>
        );
      case MODULES.ADMIN:
        return (
          <ErrorBoundary fallback={ModuleErrorFallback}>
            <AdminConfig />
          </ErrorBoundary>
        );
      case PERMISSIONS.USER_MANAGEMENT:
        if (hasPermission(PERMISSIONS.USER_MANAGEMENT)) {
          return (
            <ErrorBoundary fallback={ModuleErrorFallback}>
              <UserManagement />
            </ErrorBoundary>
          );
        }
        return (
          <div className="module-placeholder">
            <h2>Access Denied</h2>
            <p>You don't have permission to access User Management</p>
            <button onClick={() => setActiveModule(MODULES.DASHBOARD)} className="btn-back">
              ← Back to Dashboard
            </button>
          </div>
        );
      default:
        return (
          <div className="module-placeholder">
            <h2>Module: {activeModule}</h2>
            <p>This module is under development</p>
            <button onClick={() => setActiveModule(MODULES.DASHBOARD)} className="btn-back">
              ← Back to Dashboard
            </button>
          </div>
        );
    }
  };

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <>
      <UpdateBanner />
      <div className="App">
        {/* Left Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
          <div className="sidebar-header">
            <h2>HosePro</h2>
            <div className="user-info">
              <span className="user-name">{currentUser?.name}</span>
              <span className="user-role">{currentUser?.role?.replace('_', ' ')}</span>
            </div>
          </div>
          <nav className="sidebar-nav">
            <ul>
              <li className={activeModule === MODULES.DASHBOARD ? 'active' : ''}>
                <a href="#dashboard" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.DASHBOARD); }}>Dashboard</a>
              </li>
              <li className={activeModule === MODULES.LIBRARY ? 'active' : ''}>
                <a href="#library" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.LIBRARY); }}>Hose Library</a>
              </li>
              {(currentUser?.role === USER_ROLES.SUPER_ADMIN || currentUser?.role === USER_ROLES.ADMIN) && (
                <li className={activeModule === MODULES.TEMPLATES ? 'active' : ''}>
                  <a href="#templates" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.TEMPLATES); }}>Templates</a>
                </li>
              )}
              <li className={activeModule === MODULES.DRAWINGS ? 'active' : ''}>
                <a href="#drawings" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.DRAWINGS); }}>Drawings</a>
              </li>
              <li className={activeModule === MODULES.INVENTORY ? 'active' : ''}>
                <a href="#inventory" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.INVENTORY); }}>Inventory</a>
              </li>
              {(currentUser?.role === USER_ROLES.SUPER_ADMIN || currentUser?.role === USER_ROLES.ADMIN) && (
                <li className={activeModule === MODULES.PRICING ? 'active' : ''}>
                  <a href="#pricing" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.PRICING); }}>Pricing</a>
                </li>
              )}
              <li className={activeModule === MODULES.REPORTS ? 'active' : ''}>
                <a href="#reports" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.REPORTS); }}>Reports</a>
              </li>
              {(currentUser?.role === USER_ROLES.SUPER_ADMIN || currentUser?.role === USER_ROLES.ADMIN) && (
                <li className={activeModule === MODULES.ADMIN ? 'active' : ''}>
                  <a href="#settings" onClick={(e) => { e.preventDefault(); setActiveModule(MODULES.ADMIN); }}>Admin Settings</a>
                </li>
              )}
              {hasPermission(PERMISSIONS.USER_MANAGEMENT) && (
                <li className={activeModule === PERMISSIONS.USER_MANAGEMENT ? 'active' : ''}>
                  <a href="#users" onClick={(e) => { e.preventDefault(); setActiveModule(PERMISSIONS.USER_MANAGEMENT); }}>User Management</a>
                </li>
              )}
            </ul>
          </nav>
          <div className="sidebar-footer">
            <ul>
              <li><a href="#help">Help</a></li>
              <li><a href="#feedback">Feedback</a></li>
              <li>
                <a href="#logout" onClick={(e) => { e.preventDefault(); handleLogout(); }} className="logout-link">
                  🚪 Logout
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Main Header */}
          <header className="main-header">
            <div className="header-top">
              <button className="menu-toggle" onClick={toggleSidebar}>
                ☰
              </button>
              <h1>Hose Management Overview</h1>
            </div>

            {/* Summary Metrics */}
            <div className="summary-metrics">
              <div className="metric">
                <span className="label">Total Hoses:</span>
                <span className="value">{summaryMetrics.totalHoses}</span>
              </div>
              <div className="metric">
                <span className="label">Pending Approvals:</span>
                <span className="value">{summaryMetrics.pendingApprovals}</span>
              </div>
              <div className="metric">
                <span className="label">My Drawings:</span>
                <span className="value">{summaryMetrics.activeDrawings}</span>
              </div>
              <div className="metric">
                <span className="label">Approved This Week:</span>
                <span className="value">{summaryMetrics.approvedThisWeek}</span>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          {renderMainContent()}
        </div>
      </div>
    </>
  );
}

export default App;