import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';

const ACTION_LABELS = {
  login: { label: 'Login', icon: '🔐', color: 'var(--green-600)' },
  logout: { label: 'Logout', icon: '🚪', color: 'var(--gray-500)' },
  register: { label: 'Registration', icon: '✍️', color: 'var(--blue-600)' },
  view_program: { label: 'Viewed Program', icon: '👁️', color: 'var(--blue-500)' },
  apply_program: { label: 'Applied', icon: '📝', color: 'var(--green-500)' },
  view_dashboard: { label: 'Dashboard View', icon: '📊', color: 'var(--gray-500)' },
  view_applications: { label: 'Viewed Applications', icon: '📄', color: 'var(--gray-400)' },
  ai_chat: { label: 'AI Chat', icon: '🤖', color: 'var(--blue-600)' },
  search_programs: { label: 'Searched', icon: '🔍', color: 'var(--gray-500)' },
  password_reset_request: { label: 'Password Reset Request', icon: '🔑', color: 'var(--warning)' },
  password_reset_complete: { label: 'Password Reset', icon: '✅', color: 'var(--green-500)' },
  admin_reset_password: { label: 'Admin Reset Password', icon: '🔧', color: 'var(--danger)' },
  admin_view_users: { label: 'Viewed Users', icon: '👥', color: 'var(--gray-500)' },
  admin_create_program: { label: 'Created Program', icon: '➕', color: 'var(--green-600)' },
  admin_edit_program: { label: 'Edited Program', icon: '✏️', color: 'var(--blue-500)' },
  admin_delete_program: { label: 'Deleted Program', icon: '🗑️', color: 'var(--danger)' },
  admin_review_application: { label: 'Reviewed Application', icon: '⚖️', color: 'var(--gold)' },
  admin_post_announcement: { label: 'Posted Announcement', icon: '📢', color: 'var(--blue-600)' },
};

function MiniBarChart({ data }) {
  if (!data || data.length === 0) return <div style={{ color: 'var(--gray-400)', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No data yet</div>;
  const max = Math.max(...data.map(d => d.count), 1);

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '80px', padding: '8px 0' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <div style={{ fontSize: '10px', color: 'var(--gray-400)', fontWeight: '600' }}>{d.count}</div>
          <div style={{
            width: '100%', borderRadius: '4px 4px 0 0',
            background: 'linear-gradient(180deg, var(--green-500), var(--green-700))',
            height: `${Math.max((d.count / max) * 60, 4)}px`,
            transition: 'height 0.5s ease',
            minHeight: '4px'
          }} />
          <div style={{ fontSize: '9px', color: 'var(--gray-400)', textAlign: 'center', lineHeight: 1 }}>
            {d._id?.slice(5)} {/* MM-DD */}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ActivityTracker() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [filter, setFilter] = useState({ action: '', userId: '', page: 1 });
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/activity/stats');
      setStats(data);
      setLastRefresh(new Date());
    } catch (err) { console.error(err); }
  }, []);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const params = new URLSearchParams({
        limit: 20,
        page: filter.page,
        ...(filter.action && { action: filter.action }),
        ...(filter.userId && { userId: filter.userId }),
      });
      const { data } = await api.get(`/activity?${params}`);
      setLogs(data.logs);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLogsLoading(false); }
  }, [filter]);

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchStats(), fetchLogs()]);
      setLoading(false);
    };
    init();
  }, [fetchStats, fetchLogs]);

  // Auto-refresh every 30s
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchStats();
      fetchLogs();
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchStats, fetchLogs]);

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(date).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' });
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--gray-900)', marginBottom: '4px' }}>
                📡 Activity Tracker
              </h1>
              <p style={{ color: 'var(--gray-500)', fontSize: '14px' }}>
                Real-time monitoring of all user activities on EmpowerHub
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                Last updated: {lastRefresh.toLocaleTimeString()}
              </div>
              <button
                onClick={() => { fetchStats(); fetchLogs(); }}
                className="btn btn-secondary btn-sm"
              >🔄 Refresh</button>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`btn btn-sm ${autoRefresh ? 'btn-primary' : 'btn-secondary'}`}
              >
                {autoRefresh ? '⏸ Auto-On' : '▶ Auto-Refresh'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '80px' }}><div className="spinner"></div></div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="stats-grid" style={{ marginBottom: '28px' }}>
                <div className="stat-card blue">
                  <div className="stat-label">Total Events</div>
                  <div className="stat-value">{stats?.totalLogs?.toLocaleString() || 0}</div>
                  <div className="stat-icon">📊</div>
                </div>
                <div className="stat-card green">
                  <div className="stat-label">Today's Activity</div>
                  <div className="stat-value">{stats?.todayLogs || 0}</div>
                  <div className="stat-icon">📅</div>
                </div>
                <div className="stat-card gold">
                  <div className="stat-label">Logins Today</div>
                  <div className="stat-value">{stats?.loginsToday || 0}</div>
                  <div className="stat-icon">🔐</div>
                </div>
                <div className="stat-card green">
                  <div className="stat-label">Active This Week</div>
                  <div className="stat-value">{stats?.activeUsersThisWeek || 0}</div>
                  <div className="stat-icon">👥</div>
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: '28px', gap: '20px' }}>
                {/* Activity Chart */}
                <div className="card">
                  <div className="card-header">
                    <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', fontSize: '15px' }}>📈 Activity — Last 7 Days</h3>
                  </div>
                  <div className="card-body">
                    <MiniBarChart data={stats?.dailyActivity || []} />
                  </div>
                </div>

                {/* Top Actions */}
                <div className="card">
                  <div className="card-header">
                    <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', fontSize: '15px' }}>🏆 Top Actions</h3>
                  </div>
                  <div className="card-body" style={{ padding: '12px 20px' }}>
                    {(stats?.actionBreakdown || []).slice(0, 6).map((item, i) => {
                      const cfg = ACTION_LABELS[item._id] || { label: item._id, icon: '❓', color: 'var(--gray-500)' };
                      const maxCount = stats?.actionBreakdown?.[0]?.count || 1;
                      return (
                        <div key={i} style={{ marginBottom: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {cfg.icon} {cfg.label}
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: cfg.color }}>{item.count}</span>
                          </div>
                          <div style={{ height: '4px', background: 'var(--gray-100)', borderRadius: '2px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', borderRadius: '2px',
                              background: cfg.color,
                              width: `${(item.count / maxCount) * 100}%`,
                              transition: 'width 0.5s ease'
                            }} />
                          </div>
                        </div>
                      );
                    })}
                    {(!stats?.actionBreakdown?.length) && (
                      <div style={{ textAlign: 'center', color: 'var(--gray-400)', fontSize: '13px', padding: '20px 0' }}>No activity data yet</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="card" style={{ marginBottom: '20px' }}>
                <div className="card-body" style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--gray-600)' }}>Filter:</div>
                    <select
                      className="form-select"
                      value={filter.action}
                      onChange={e => setFilter({ ...filter, action: e.target.value, page: 1 })}
                      style={{ maxWidth: '220px', padding: '8px 12px', fontSize: '13px' }}
                    >
                      <option value="">All Actions</option>
                      {Object.entries(ACTION_LABELS).map(([key, val]) => (
                        <option key={key} value={key}>{val.icon} {val.label}</option>
                      ))}
                    </select>
                    <input
                      className="form-input"
                      placeholder="Filter by User ID..."
                      value={filter.userId}
                      onChange={e => setFilter({ ...filter, userId: e.target.value, page: 1 })}
                      style={{ maxWidth: '220px', padding: '8px 12px', fontSize: '13px' }}
                    />
                    {(filter.action || filter.userId) && (
                      <button className="btn btn-ghost btn-sm" onClick={() => setFilter({ action: '', userId: '', page: 1 })}>
                        ✕ Clear
                      </button>
                    )}
                    <div style={{ marginLeft: 'auto', fontSize: '13px', color: 'var(--gray-400)' }}>
                      {total.toLocaleString()} total events
                    </div>
                  </div>
                </div>
              </div>

              {/* Logs Table */}
              <div className="card">
                <div className="card-header">
                  <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', fontSize: '15px' }}>🗂️ Activity Log</h3>
                </div>
                {logsLoading ? (
                  <div className="flex-center" style={{ padding: '40px' }}><div className="spinner"></div></div>
                ) : logs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <h3>No Activity Found</h3>
                    <p>No events match your current filters.</p>
                  </div>
                ) : (
                  <>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>Action</th>
                            <th>User</th>
                            <th>Description</th>
                            <th>IP Address</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {logs.map(log => {
                            const cfg = ACTION_LABELS[log.action] || { label: log.action, icon: '❓', color: 'var(--gray-500)' };
                            return (
                              <tr key={log._id}>
                                <td>
                                  <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: '700',
                                    background: `${cfg.color}18`, color: cfg.color,
                                    border: `1px solid ${cfg.color}40`
                                  }}>
                                    {cfg.icon} {cfg.label}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ fontWeight: '600', fontSize: '13px' }}>
                                    {log.userId?.name || 'Unknown'}
                                  </div>
                                  <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
                                    {log.userId?.role === 'admin' ? '👑 Admin' : '👤 User'}
                                  </div>
                                </td>
                                <td style={{ fontSize: '12px', color: 'var(--gray-600)', maxWidth: '240px' }}>
                                  {log.description || '—'}
                                </td>
                                <td style={{ fontSize: '12px', color: 'var(--gray-400)', fontFamily: 'monospace' }}>
                                  {log.ipAddress || '—'}
                                </td>
                                <td style={{ fontSize: '12px', color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>
                                  {timeAgo(log.createdAt)}
                                  <div style={{ fontSize: '10px', color: 'var(--gray-300)' }}>
                                    {new Date(log.createdAt).toLocaleTimeString('en-NG')}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--gray-100)' }}>
                      <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                        Page {filter.page} of {Math.ceil(total / 20)}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setFilter(f => ({ ...f, page: Math.max(1, f.page - 1) }))}
                          disabled={filter.page === 1}
                        >← Prev</button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setFilter(f => ({ ...f, page: f.page + 1 }))}
                          disabled={filter.page >= Math.ceil(total / 20)}
                        >Next →</button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
