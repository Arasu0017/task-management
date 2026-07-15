import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/Toast';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'var(--font-sans)',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--accent-color)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
          <span>Loading Session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Background Glowing Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <Navbar />

      {user ? (
        <Dashboard />
      ) : (
        <AuthModal />
      )}

      <ToastContainer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <AppContent />
      </TaskProvider>
    </AuthProvider>
  );
}

export default App;
