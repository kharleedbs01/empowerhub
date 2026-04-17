import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: '📊', end: true },
  { to: '/admin/programs', label: 'Manage Programs', icon: '📋' },
  { to: '/admin/programs/add', label: 'Add Program', icon: '➕' },
  { to: '/admin/applications', label: 'Applications', icon: '📝' },
  { to: '/admin/announcements', label: 'Announcements', icon: '📢' },
  { to: '/admin/users', label: 'Manage Users', icon: '👥' },
  { to: '/admin/activity', label: 'Activity Tracker', icon: '📡' },
];

const userLinks = [
  { to: '/dashboard', label: 'Overview', icon: '🏠', end: true },
  { to: '/programs', label: 'Browse Programs', icon: '🔍' },
  { to: '/dashboard/my-applications', label: 'My Applications', icon: '📄' },
];

export default function Sidebar({ isAdmin }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : userLinks;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <aside className="sidebar">
      {/* User info */}
      <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--green-500), var(--blue-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px', flexShrink: 0 }}>{initials}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: '11px', color: 'var(--green-400)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-title">{isAdmin ? 'Admin Menu' : 'Menu'}</div>
      {links.map(link => (
        <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span>{link.icon}</span>{link.label}
        </NavLink>
      ))}

      {/* Logout */}
      <div style={{ position: 'absolute', bottom: '20px', left: 0, right: 0, padding: '0 20px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
        <button onClick={handleLogout} style={{ width: '100%', padding: '10px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#f87171', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
