import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ programs: 0, users: 0, apps: { total: 0, pending: 0, approved: 0, rejected: 0 } });
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progRes, userRes, appRes] = await Promise.all([
          api.get('/programs'),
          api.get('/users'),
          api.get('/applications')
        ]);
        const apps = appRes.data.applications;
        setStats({
          programs: progRes.data.count,
          users: userRes.data.count,
          apps: {
            total: apps.length,
            pending: apps.filter(a => a.status === 'pending').length,
            approved: apps.filter(a => a.status === 'approved').length,
            rejected: apps.filter(a => a.status === 'rejected').length,
          }
        });
        setRecentApps(apps.slice(0, 6));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          {/* Welcome Banner */}
          <div style={{
            background: 'linear-gradient(135deg, var(--green-800), var(--blue-900))',
            borderRadius: 'var(--radius-lg)', padding: '28px 32px', color: 'white', marginBottom: '28px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '6px' }}>👑 Admin Dashboard</h2>
                <p style={{ opacity: 0.8, fontSize: '14px' }}>EmpowerHub Management Portal — Federal Government of Nigeria</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to="/admin/programs/add" className="btn btn-primary" style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)' }}>
                  ➕ Add Program
                </Link>
                <Link to="/admin/applications" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}>
                  📝 Review Applications
                </Link>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <div className="stat-card blue">
              <div className="stat-label">Total Programs</div>
              <div className="stat-value">{stats.programs}</div>
              <div className="stat-icon">📋</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Registered Users</div>
              <div className="stat-value">{stats.users}</div>
              <div className="stat-icon">👥</div>
            </div>
            <div className="stat-card gold">
              <div className="stat-label">Total Applications</div>
              <div className="stat-value">{stats.apps.total}</div>
              <div className="stat-icon">📄</div>
            </div>
            <div className="stat-card gold">
              <div className="stat-label">Pending Review</div>
              <div className="stat-value">{stats.apps.pending}</div>
              <div className="stat-icon">⏳</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Approved</div>
              <div className="stat-value">{stats.apps.approved}</div>
              <div className="stat-icon">✅</div>
            </div>
            <div className="stat-card red">
              <div className="stat-label">Rejected</div>
              <div className="stat-value">{stats.apps.rejected}</div>
              <div className="stat-icon">❌</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid-2" style={{ marginBottom: '24px' }}>
            {[
              { to: '/admin/programs/add', icon: '➕', title: 'Add New Program', desc: 'Create a new empowerment program', color: 'var(--green-600)' },
              { to: '/admin/applications', icon: '📝', title: 'Review Applications', desc: `${stats.apps.pending} pending applications`, color: 'var(--gold)' },
              { to: '/admin/announcements', icon: '📢', title: 'Post Announcement', desc: 'Broadcast updates to all users', color: 'var(--blue-600)' },
              { to: '/admin/users', icon: '👥', title: 'Manage Users', desc: `${stats.users} registered users`, color: 'var(--green-500)' },
            ].map(action => (
              <Link key={action.to} to={action.to} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: 'var(--radius-sm)',
                    background: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '22px', flexShrink: 0
                  }}>{action.icon}</div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '3px' }}>{action.title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{action.desc}</div>
                  </div>
                  <div style={{ marginLeft: 'auto', color: 'var(--gray-400)' }}>→</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Recent Applications Table */}
          <div className="card">
            <div className="card-header flex-between">
              <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', fontSize: '16px' }}>Recent Applications</h3>
              <Link to="/admin/applications" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            {loading ? (
              <div className="flex-center" style={{ padding: '40px' }}><div className="spinner"></div></div>
            ) : recentApps.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📄</div><h3>No Applications Yet</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Program</th>
                      <th>Date Applied</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApps.map(app => (
                      <tr key={app._id}>
                        <td>
                          <div style={{ fontWeight: '600', fontSize: '14px' }}>{app.userId?.name || '—'}</div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{app.userId?.email}</div>
                        </td>
                        <td style={{ fontSize: '13px' }}>{app.programId?.title || '—'}</td>
                        <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{new Date(app.dateApplied).toLocaleDateString('en-NG')}</td>
                        <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
