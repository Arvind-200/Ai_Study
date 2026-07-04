import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiMessageSquare, FiFileText, FiEdit3, FiLayers, FiCalendar, FiUser, FiSettings } from 'react-icons/fi';

const navItems = [
  { path: '/dashboard', icon: FiGrid, label: 'Dashboard' },
  { path: '/chat', icon: FiMessageSquare, label: 'AI Chat' },
  { path: '/notes', icon: FiFileText, label: 'Study Notes' },
  { path: '/quiz', icon: FiEdit3, label: 'Quiz Generator' },
  { path: '/flashcards', icon: FiLayers, label: 'Flashcards' },
  { path: '/study-plan', icon: FiCalendar, label: 'Study Plan' },
  { path: '/profile', icon: FiUser, label: 'Profile' },
  { path: '/settings', icon: FiSettings, label: 'Settings' }
];

const Sidebar = ({ isOpen }) => {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>AI</div>
        <span className="sidebar-logo">StudyAI</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Online</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
