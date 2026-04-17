import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [resetModal, setResetModal] = useState(null);
  const [resetForm, setResetForm] = useState({ newPassword: '', confirmPassword: '' });
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    api.get('/users')
      .then(res => setUsers(res.data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/toggle-status`);
      setUsers(users.map(u => u._id === userId ? res.data.user : u));
      toast.success(`User ${res.data.user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleResetPassword = async () => {
    if (!resetForm.newPassword || resetForm.newPassword.length < 6)
      return toast.error('Password must be at least 6 characters');
    if (resetForm.newPassword !== resetForm.confirmPassword)
      return toast.error('Passwords do not match');
    setResetting(true);
    try {
      const res = await api.put(`/users/${resetModal._id}/reset-password`, { newPassword: resetForm.newPassword });
      toast.success(res.data.message);
      setResetModal(null);
      setResetForm({ newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return;
    try {
      const res = await api.put(`/users/${userId}/change-role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? res.data.user : u));
      toast.success(`Role updated to ${newRole}`);
    } catch {
      toast.error('Failed to change role');
    }
  };

  const filtered = users.filter(u => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchSearch = !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.state || '').toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const counts = {
    all: users.length,
    user: users.filter(u => u.role === 'user').length,
    admin: users.filter(u => u.role === 'admin').length,
    active: users.filter(u => u.isActive).length,
  };

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          <div className="page-header">
            <h1>Manage Users</h1>
            <p>View, manage accounts, reset passwords, and control user access</p>
          </div>

          <div className="stats-grid" style={{ marginBottom: '24px' }}>
            <div className="stat-card blue"><div className="stat-label">Total Users</div><div className="stat-value">{counts.all}</div><div className="stat-icon">👥</div></div>
            <div className="stat-card green"><div className="stat-label">Applicants</div><div className="stat-value">{counts.user}</div><div className="stat-icon">👤</div></div>
            <div className="stat-card gold"><div className="stat-label">Admins</div><div className="stat-value">{counts.admin}</div><div className="stat-icon">👑</div></div>
            <div className="stat-card green"><div className="stat-label">Active</div><div className="stat-value">{counts.active}</div><div className="stat-icon">✅</div></div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input style={{ flex: 1, minWidth: '220px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--gray-300)', fontSize: '14px' }}
              placeholder="🔍 Search by name, email or state..." value={search} onChange={e => setSearch(e.target.value)} />
            <div style={{ display: 'flex', gap: '8px' }}>
              {['all', 'user', 'admin'].map(role => (
                <button key={role} onClick={() => setRoleFilter(role)} className={`btn btn-sm ${roleFilter === role ? 'btn-primary' : 'btn-secondary'}`}>
                  {role === 'all' ? `All (${counts.all})` : role === 'user' ? `👤 Users (${counts.user})` : `👑 Admins (${counts.admin})`}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '64px' }}><div className="spinner"></div></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">👥</div><h3>No Users Found</h3><p>Try adjusting your search or filter.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>User</th><th>Contact</th><th>Location</th><th>Role</th><th>Joined</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0, background: u.role === 'admin' ? 'linear-gradient(135deg, var(--gold), #fbbf24)' : 'linear-gradient(135deg, var(--green-500), var(--blue-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '13px' }}>{initials(u.name)}</div>
                          <div><div style={{ fontWeight: '600', fontSize: '14px' }}>{u.name}</div><div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>···{u._id.slice(-6)}</div></div>
                        </div>
                      </td>
                      <td><div style={{ fontSize: '13px' }}>{u.email}</div>{u.phone && <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{u.phone}</div>}</td>
                      <td><div style={{ fontSize: '13px', color: 'var(--gray-600)' }}>{u.state || '—'}</div>{u.lga && <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{u.lga}</div>}</td>
                      <td>
                        <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)}
                          style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '12px', fontWeight: '600', border: '1.5px solid var(--gray-300)', cursor: 'pointer', background: u.role === 'admin' ? 'var(--warning-light)' : 'var(--blue-50)', color: u.role === 'admin' ? '#92400e' : 'var(--blue-800)' }}>
                          <option value="user">👤 User</option>
                          <option value="admin">👑 Admin</option>
                        </select>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{new Date(u.createdAt).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                      <td><span className={`badge ${u.isActive ? 'badge-approved' : 'badge-rejected'}`}>{u.isActive ? '✅ Active' : '⛔ Inactive'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button className="btn btn-sm" onClick={() => { setResetModal(u); setResetForm({ newPassword: '', confirmPassword: '' }); }}
                            style={{ background: 'var(--warning-light)', color: '#92400e', border: '1px solid #fde68a', fontSize: '11px', padding: '5px 8px' }}>🔑 Reset Pwd</button>
                          <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-primary'}`} onClick={() => handleToggle(u._id)} style={{ fontSize: '11px', padding: '5px 8px' }}>
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--gray-400)', textAlign: 'right' }}>Showing {filtered.length} of {users.length} users</div>
        </main>
      </div>

      {/* Password Reset Modal */}
      {resetModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '440px', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #92400e, var(--warning))', padding: '20px 24px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Admin Action</div>
                <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', fontSize: '18px' }}>🔑 Reset User Password</h3>
              </div>
              <button onClick={() => setResetModal(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', fontSize: '16px' }}>✕</button>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0, background: resetModal.role === 'admin' ? 'linear-gradient(135deg, var(--gold), #fbbf24)' : 'linear-gradient(135deg, var(--green-500), var(--blue-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px' }}>
                  {initials(resetModal.name)}
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '15px' }}>{resetModal.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{resetModal.email}</div>
                  <span className={`badge ${resetModal.role === 'admin' ? 'badge-approved' : 'badge-info'}`} style={{ marginTop: '4px', fontSize: '10px' }}>{resetModal.role === 'admin' ? '👑 Admin' : '👤 User'}</span>
                </div>
              </div>
              <div className="alert alert-warning" style={{ marginBottom: '20px', fontSize: '13px' }}>
                ⚠️ This immediately changes the user's password. They must use the new password on next login.
              </div>
              <div className="form-group">
                <label className="form-label">New Password *</label>
                <input className="form-input" type="password" placeholder="Min. 6 characters" value={resetForm.newPassword} onChange={e => setResetForm({ ...resetForm, newPassword: e.target.value })} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password *</label>
                <input className="form-input" type="password" placeholder="Repeat new password" value={resetForm.confirmPassword} onChange={e => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
                  style={{ borderColor: resetForm.confirmPassword ? (resetForm.newPassword === resetForm.confirmPassword ? 'var(--green-500)' : 'var(--danger)') : undefined }} />
                {resetForm.confirmPassword && resetForm.newPassword !== resetForm.confirmPassword && <div className="form-error">Passwords do not match</div>}
                {resetForm.confirmPassword && resetForm.newPassword === resetForm.confirmPassword && <div style={{ fontSize: '12px', color: 'var(--green-600)', marginTop: '4px', fontWeight: '600' }}>✓ Passwords match</div>}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button className="btn btn-lg" onClick={handleResetPassword} disabled={resetting || !resetForm.newPassword || resetForm.newPassword !== resetForm.confirmPassword}
                  style={{ flex: 1, background: 'linear-gradient(135deg, #92400e, var(--warning))', color: 'white', opacity: (resetting || !resetForm.newPassword || resetForm.newPassword !== resetForm.confirmPassword) ? 0.6 : 1 }}>
                  {resetting ? '⏳ Resetting...' : '🔑 Reset Password'}
                </button>
                <button className="btn btn-secondary btn-lg" onClick={() => setResetModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
