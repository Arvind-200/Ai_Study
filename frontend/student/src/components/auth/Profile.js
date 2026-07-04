import React, { useState, useContext, useCallback } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import { getInitials, getAvatarColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser, logout } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = useCallback(async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await updateUser(form);
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  }, [form, updateUser]);

  const handleChangePassword = useCallback(async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      return toast.error('Passwords do not match');
    }
    try {
      setLoading(true);
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  }, [passwordForm]);

  const handleDeleteAccount = useCallback(async () => {
    if (!window.confirm('Are you sure? This cannot be undone.')) return;
    try {
      await authAPI.deleteAccount();
      toast.success('Account deleted');
      logout();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    }
  }, [logout]);

  if (!user) return null;

  return (
    <div className="animate-fade-in">
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">My Profile</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        <div className="card" style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: getAvatarColor(user.name),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 28, marginBottom: 8
            }}>
              {getInitials(user.name)}
            </div>
            <span className="badge badge-primary">{user.role}</span>
          </div>

          {editing ? (
            <form onSubmit={handleUpdateProfile} style={{ flex: 1 }}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text" className="form-input"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea
                  className="form-textarea"
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{user.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>{user.email}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{user.bio || 'No bio yet'}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div className="dashboard-section">
        <h2 className="section-title" style={{ marginBottom: 16 }}>Change Password</h2>
        <form onSubmit={handleChangePassword} className="card">
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password" className="form-input"
              value={passwordForm.currentPassword}
              onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password" className="form-input"
              value={passwordForm.newPassword}
              onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password" className="form-input"
              value={passwordForm.confirmNewPassword}
              onChange={e => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="dashboard-section">
        <h2 className="section-title" style={{ marginBottom: 16, color: 'var(--danger)' }}>Danger Zone</h2>
        <div className="card">
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>
            Once you delete your account, there is no going back. All your data will be permanently removed.
          </p>
          <button className="btn btn-danger" onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
