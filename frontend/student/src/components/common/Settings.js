import React, { useContext, useCallback } from 'react';
import { ThemeContext } from '../../contexts/ThemeContext';
import { AuthContext } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { FiSun, FiMoon, FiBell, FiLock } from 'react-icons/fi';
import { authAPI } from '../../services/api';

const Settings = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const handleDeleteAccount = useCallback(async () => {
    if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
    try {
      await authAPI.deleteAccount();
      toast.success('Account deleted');
      localStorage.clear();
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    }
  }, []);

  return (
    <div className="animate-fade-in" style={{ maxWidth: 600 }}>
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Settings</h2>
        </div>

        {/* Theme */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {isDark ? <FiMoon size={20} /> : <FiSun size={20} />}
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 600 }}>Theme</h4>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isDark ? 'Dark mode' : 'Light mode'}
                </p>
              </div>
            </div>
            <div className={`toggle ${isDark ? 'active' : ''}`} onClick={toggleTheme}>
              <div className="toggle-thumb" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FiBell size={20} />
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>Notifications</h4>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Email notifications (coming soon)</p>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="card" style={{ marginBottom: 16 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Account</h4>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Email: {user?.email}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Role: {user?.role}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
          </p>
        </div>

        {/* Danger Zone */}
        <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--danger)', marginBottom: 8 }}>
            <FiLock size={14} style={{ marginRight: 4 }} /> Danger Zone
          </h4>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
            Permanently delete your account and all associated data.
          </p>
          <button className="btn btn-danger btn-sm" onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
