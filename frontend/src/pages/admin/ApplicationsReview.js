import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ApplicationsReview() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewData, setReviewData] = useState({ status: '', adminNote: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/applications')
      .then(res => setApplications(res.data.applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  const counts = {
    all: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  const openReview = (app) => {
    setReviewData({ status: app.status, adminNote: app.adminNote || '' });
    setReviewModal(app);
  };

  const handleReview = async () => {
    if (!reviewData.status) return toast.error('Please select a status');
    setSaving(true);
    try {
      const res = await api.put(`/applications/${reviewModal._id}`, reviewData);
      setApplications(applications.map(a => a._id === reviewModal._id ? res.data.application : a));
      toast.success(`Application ${reviewData.status} successfully`);
      setReviewModal(null);
    } catch {
      toast.error('Failed to update application');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          <div className="page-header">
            <h1>Applications Review</h1>
            <p>Review and process all program applications</p>
          </div>

          {/* Stats row */}
          <div className="stats-grid" style={{ marginBottom: '24px' }}>
            <div className="stat-card gold">
              <div className="stat-label">Total</div>
              <div className="stat-value">{counts.all}</div>
              <div className="stat-icon">📄</div>
            </div>
            <div className="stat-card gold">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{counts.pending}</div>
              <div className="stat-icon">⏳</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Approved</div>
              <div className="stat-value">{counts.approved}</div>
              <div className="stat-icon">✅</div>
            </div>
            <div className="stat-card red">
              <div className="stat-label">Rejected</div>
              <div className="stat-value">{counts.rejected}</div>
              <div className="stat-icon">❌</div>
            </div>
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {['all', 'pending', 'approved', 'rejected'].map(tab => (
              <button key={tab} onClick={() => setFilter(tab)}
                className={`btn btn-sm ${filter === tab ? 'btn-primary' : 'btn-secondary'}`}>
                {tab === 'pending' ? '⏳' : tab === 'approved' ? '✅' : tab === 'rejected' ? '❌' : '📋'}{' '}
                {tab.charAt(0).toUpperCase() + tab.slice(1)} ({counts[tab]})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '64px' }}><div className="spinner"></div></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <h3>No {filter === 'all' ? '' : filter} Applications</h3>
              <p>No applications to display for this filter.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Program</th>
                    <th>State</th>
                    <th>Date Applied</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(app => (
                    <tr key={app._id}>
                      <td>
                        <div style={{ fontWeight: '600', fontSize: '14px' }}>{app.userId?.name || '—'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{app.userId?.email}</div>
                        {app.userId?.phone && <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{app.userId.phone}</div>}
                      </td>
                      <td>
                        <div style={{ fontSize: '13px', fontWeight: '500', maxWidth: '220px' }}>{app.programId?.title || '—'}</div>
                        {app.programId?.category && <span className="badge badge-category" style={{ marginTop: '4px', fontSize: '10px' }}>{app.programId.category}</span>}
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--gray-600)' }}>{app.userId?.state || '—'}</td>
                      <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                        {new Date(app.dateApplied).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => openReview(app)}>
                          🔍 Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Review Modal */}
          {reviewModal && (
            <div style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
              zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
            }}>
              <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.3)' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>🔍 Review Application</h3>
                  <button onClick={() => setReviewModal(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--gray-400)' }}>✕</button>
                </div>

                <div style={{ padding: '24px' }}>
                  {/* Applicant Details */}
                  <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Applicant Information</div>
                    <div className="grid-2" style={{ gap: '10px' }}>
                      {[
                        { label: 'Name', value: reviewModal.userId?.name },
                        { label: 'Email', value: reviewModal.userId?.email },
                        { label: 'Phone', value: reviewModal.userId?.phone || 'N/A' },
                        { label: 'State', value: reviewModal.userId?.state || 'N/A' },
                        { label: 'LGA', value: reviewModal.userId?.lga || 'N/A' },
                        { label: 'Applied', value: new Date(reviewModal.dateApplied).toLocaleDateString('en-NG') },
                      ].map(item => (
                        <div key={item.label}>
                          <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '2px' }}>{item.label}</div>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--gray-800)' }}>{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Program */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>Program Applied For</div>
                    <div style={{ fontSize: '15px', fontWeight: '600', color: 'var(--gray-800)' }}>{reviewModal.programId?.title}</div>
                    {reviewModal.programId?.category && <span className="badge badge-info" style={{ marginTop: '4px' }}>{reviewModal.programId.category}</span>}
                  </div>

                  {/* Motivation */}
                  {reviewModal.motivation && (
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>Motivation Statement</div>
                      <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '12px', fontSize: '13px', color: 'var(--gray-700)', lineHeight: '1.7', borderLeft: '3px solid var(--green-400)' }}>
                        {reviewModal.motivation}
                      </div>
                    </div>
                  )}

                  {/* Experience */}
                  {reviewModal.experience && (
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>Experience / Background</div>
                      <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '12px', fontSize: '13px', color: 'var(--gray-700)', lineHeight: '1.7', borderLeft: '3px solid var(--blue-500)' }}>
                        {reviewModal.experience}
                      </div>
                    </div>
                  )}

                  <div className="divider" />

                  {/* Decision */}
                  <div className="form-group">
                    <label className="form-label">Decision *</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {[
                        { value: 'approved', label: '✅ Approve', bg: 'var(--green-50)', border: 'var(--green-400)', color: 'var(--green-700)' },
                        { value: 'rejected', label: '❌ Reject', bg: 'var(--danger-light)', border: '#f87171', color: 'var(--danger)' },
                        { value: 'pending', label: '⏳ Keep Pending', bg: 'var(--warning-light)', border: '#fbbf24', color: '#92400e' },
                      ].map(opt => (
                        <button key={opt.value} type="button"
                          onClick={() => setReviewData({ ...reviewData, status: opt.value })}
                          style={{
                            flex: 1, padding: '10px 8px', borderRadius: 'var(--radius-sm)',
                            border: `2px solid ${reviewData.status === opt.value ? opt.border : 'var(--gray-200)'}`,
                            background: reviewData.status === opt.value ? opt.bg : 'white',
                            color: reviewData.status === opt.value ? opt.color : 'var(--gray-500)',
                            fontWeight: '600', fontSize: '13px', cursor: 'pointer', transition: 'all 0.15s'
                          }}>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Admin Note (optional — visible to applicant)</label>
                    <textarea className="form-textarea" rows={3}
                      placeholder="Add a note for the applicant explaining the decision..."
                      value={reviewData.adminNote}
                      onChange={e => setReviewData({ ...reviewData, adminNote: e.target.value })} />
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-primary btn-lg" onClick={handleReview} disabled={saving || !reviewData.status} style={{ flex: 1 }}>
                      {saving ? '⏳ Saving...' : '💾 Save Decision'}
                    </button>
                    <button className="btn btn-secondary btn-lg" onClick={() => setReviewModal(null)}>Cancel</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
