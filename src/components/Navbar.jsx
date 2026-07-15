import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { Sun, Moon, LogOut, CheckSquare, User } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { wsConnected } = useTasks();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <nav className="navbar glass-panel">
      <div className="nav-brand">
        <CheckSquare size={24} style={{ color: 'var(--accent-color)' }} />
        <span className="gradient-text">SyncTask</span>
      </div>

      {user && (
        <div className="nav-actions">
          <div className="ws-indicator" title={wsConnected ? 'Connected to real-time updates' : 'Reconnecting to updates...'}>
            <div className={`ws-dot ${wsConnected ? 'connected' : 'disconnected'}`} />
            <span>{wsConnected ? 'Sync Live' : 'Offline'}</span>
          </div>

          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="user-tag">
            <User size={16} />
            <span>{user.username}</span>
          </div>

          <button className="logout-btn" onClick={logout} title="Log Out">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
};
