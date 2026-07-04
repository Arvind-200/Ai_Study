import React from 'react';
import { FiSun, FiMoon, FiLogOut, FiBell } from 'react-icons/fi';
import { getInitials, getAvatarColor } from '../../utils/helpers';

const TopNav = ({ user, onLogout, isDark, toggleTheme }) => {
  return (
    <div className="top-nav">
      <h1 className="page-title">AI Study Assistant</h1>

      <div className="top-nav-actions">
        <button className="btn btn-icon btn-ghost" onClick={toggleTheme} data-tooltip={isDark ? 'Light Mode' : 'Dark Mode'}>
          {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        <button className="btn btn-icon btn-ghost" data-tooltip="Notifications">
          <FiBell size={18} />
        </button>

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: getAvatarColor(user.name),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 600, fontSize: 14
            }}>
              {getInitials(user.name)}
            </div>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</span>
          </div>
        )}

        <button className="btn btn-ghost btn-sm" onClick={onLogout}>
          <FiLogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
};

export default TopNav;
