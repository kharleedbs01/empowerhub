import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/applications')
      .then(res => setApplications(res.data.applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  const statusCount = {
    all: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={false} />
        <main className="main-content">
          <div className="page-header">
            <h1>My Applications</h1>
            <p>Track the status of all your program applications</p>
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {[
              { key: 'all', label: 'All', color: 'var(--gray-700)' },
              { key: 'pending', label: '⏳ Pending', color: '#92400e' },
              { key: 'approved', label: '✅ Approved', color: 'var(--green-700)' },
              { key: 'rejected', label: '❌ Not Approved', color: 'var(--danger)' },
            ].map(tab => (
              <button key={tab.key} onClick={() => setFilter(tab.key)}
                className={`btn btn-sm ${filter === tab.key ? 'btn-primary' : 'btn-secondary'}`}>
                {tab.label} ({statusCount[tab.key]})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '64px' }}><div className="spinner"></div></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <h3>{filter === 'all' ? 'No Applications Yet' : `No ${filter} Applications`}</h3>
              <p>
                {filter === 'all'
                  ? 'Start applying to empowerment programs to see your status here.'
                  : `You have no ${filter} applications.`}
              </p>
              {filter === 'all' && <Link to="/programs" className="btn btn-primary">Browse Programs</Link>}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filtered.map(app => {
                const prog = app.programId;
                const deadline = prog?.deadline ? new Date(prog.deadline) : null;
                return (
                  <div key={app._id} className="card">
                    <div className="card-body">
                      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div style={{ flex: 1, minWidth: '240px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <span className={`badge badge-${app.status}`}>{app.status.toUpperCase()}</span>
                            {prog?.category && <span className="badge badge-category">{prog.category}</span>}
                          </div>
                          <h4 style={{ fontSize: '17px', marginBottom: '6px', fontFamily: 'var(--font-body)' }}>
                            {prog?.title || 'Program Unavailable'}
                          </h4>
                          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--gray-500)' }}>
                            <span>📅 Applied: {new Date(app.dateApplied).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                            {deadline && <span>⏰ Deadline: {deadline.toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })}</span>}
                          </div>

                          {/* Status-specific messages */}
                          {app.status === 'approved' && (
                            <div className="alert alert-success" style={{ marginTop: '12px', padding: '10px 14px', fontSize: '13px' }}>
                              🎉 Congratulations! Your application has been approved. {app.adminNote && `Note: ${app.adminNote}`}
                            </div>
                          )}
                          {app.status === 'rejected' && app.adminNote && (
                            <div className="alert alert-danger" style={{ marginTop: '12px', padding: '10px 14px', fontSize: '13px' }}>
                              📋 Admin Note: {app.adminNote}
                            </div>
                          )}
                          {app.status === 'pending' && (
                            <div className="alert alert-warning" style={{ marginTop: '12px', padding: '10px 14px', fontSize: '13px' }}>
                              ⏳ Your application is under review. This typically takes 5–7 business days.
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                          {prog?._id && (
                            <Link to={`/programs/${prog._id}`} className="btn btn-secondary btn-sm">View Program</Link>
                          )}
                        </div>
                      </div>

                      {/* Motivation preview */}
                      {app.motivation && (
                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--gray-100)' }}>
                          <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Your Motivation</div>
                          <p style={{ fontSize: '13px', color: 'var(--gray-600)', lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {app.motivation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
