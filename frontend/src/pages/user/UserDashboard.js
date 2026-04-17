import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function UserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [recentApps, setRecentApps] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, progRes] = await Promise.all([
          api.get('/applications'),
          api.get('/programs?active=true')
        ]);
        const apps = appRes.data.applications;
        setStats({
          total: apps.length,
          pending: apps.filter(a => a.status === 'pending').length,
          approved: apps.filter(a => a.status === 'approved').length,
          rejected: apps.filter(a => a.status === 'rejected').length,
        });
        setRecentApps(apps.slice(0, 3));
        setPrograms(progRes.data.programs.slice(0, 3));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={false} />
        <main className="main-content">
          {/* Welcome */}
          <div style={{
            background: 'linear-gradient(135deg, var(--green-700), var(--blue-800))',
            borderRadius: 'var(--radius-lg)', padding: '32px', color: 'white', marginBottom: '32px'
          }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>👋 Welcome back, {user?.name?.split(' ')[0]}!</div>
            <p style={{ opacity: 0.8, fontSize: '15px' }}>
              {user?.state ? `Representing ${user.state}` : 'Nigerian Youth Empowerment Portal'} — track your applications and discover new opportunities.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
              <Link to="/programs" className="btn btn-primary" style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)' }}>
                🔍 Browse Programs
              </Link>
              <Link to="/dashboard/my-applications" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}>
                📄 My Applications
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card green">
              <div className="stat-label">Total Applied</div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-icon">📋</div>
            </div>
            <div className="stat-card gold">
              <div className="stat-label">Pending Review</div>
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-icon">⏳</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Approved</div>
              <div className="stat-value">{stats.approved}</div>
              <div className="stat-icon">✅</div>
            </div>
            <div className="stat-card red">
              <div className="stat-label">Not Approved</div>
              <div className="stat-value">{stats.rejected}</div>
              <div className="stat-icon">❌</div>
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Recent Applications */}
            <div>
              <div className="flex-between mb-4">
                <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-body)', fontWeight: '600' }}>Recent Applications</h3>
                <Link to="/dashboard/my-applications" className="btn btn-ghost btn-sm" style={{ fontSize: '13px', color: 'var(--green-600)' }}>View All →</Link>
              </div>
              {loading ? (
                <div className="flex-center" style={{ padding: '32px' }}><div className="spinner"></div></div>
              ) : recentApps.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">📄</div>
                    <h3>No Applications Yet</h3>
                    <p>Start applying to empowerment programs to see your status here.</p>
                    <Link to="/programs" className="btn btn-primary">Browse Programs</Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {recentApps.map(app => (
                    <div key={app._id} className="card" style={{ padding: '16px 20px' }}>
                      <div className="flex-between">
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>{app.programId?.title || 'Program'}</div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                            Applied: {new Date(app.dateApplied).toLocaleDateString('en-NG')}
                          </div>
                        </div>
                        <span className={`badge badge-${app.status}`}>{app.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* New Programs */}
            <div>
              <div className="flex-between mb-4">
                <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-body)', fontWeight: '600' }}>Open Programs</h3>
                <Link to="/programs" className="btn btn-ghost btn-sm" style={{ fontSize: '13px', color: 'var(--green-600)' }}>View All →</Link>
              </div>
              {loading ? (
                <div className="flex-center" style={{ padding: '32px' }}><div className="spinner"></div></div>
              ) : programs.length === 0 ? (
                <div className="card">
                  <div className="card-body">
                    <p style={{ color: 'var(--gray-500)', textAlign: 'center' }}>No programs available right now.</p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {programs.map(prog => {
                    const deadline = new Date(prog.deadline);
                    const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
                    const expired = deadline < new Date();
                    return (
                      <div key={prog._id} className="card" style={{ padding: '16px 20px' }}>
                        <div className="flex-between">
                          <div style={{ flex: 1, minWidth: 0, marginRight: '12px' }}>
                            <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prog.title}</div>
                            <div style={{ fontSize: '12px', color: expired ? 'var(--danger)' : daysLeft <= 7 ? 'var(--warning)' : 'var(--gray-500)' }}>
                              {expired ? '⛔ Closed' : `📅 ${daysLeft} days left`}
                            </div>
                          </div>
                          <Link to={`/programs/${prog._id}`} className="btn btn-primary btn-sm">Apply</Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Profile summary */}
          <div className="card" style={{ marginTop: '24px' }}>
            <div className="card-header flex-between">
              <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '600', fontSize: '16px' }}>My Profile</h3>
            </div>
            <div className="card-body">
              <div className="grid-2">
                {[
                  { label: 'Full Name', value: user?.name },
                  { label: 'Email Address', value: user?.email },
                  { label: 'Phone Number', value: user?.phone || 'Not provided' },
                  { label: 'State', value: user?.state || 'Not provided' },
                  { label: 'LGA', value: user?.lga || 'Not provided' },
                  { label: 'Role', value: user?.role === 'admin' ? '👑 Administrator' : '👤 Applicant' },
                ].map(item => (
                  <div key={item.label} style={{ padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{item.label}</div>
                    <div style={{ fontSize: '14px', color: 'var(--gray-800)', fontWeight: '500' }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
