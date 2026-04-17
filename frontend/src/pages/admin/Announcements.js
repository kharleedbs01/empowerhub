import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const TYPE_CONFIG = {
  info: { label: '📘 Info', bg: 'var(--blue-50)', color: 'var(--blue-800)', border: 'var(--blue-100)' },
  success: { label: '✅ Success', bg: 'var(--green-50)', color: 'var(--green-800)', border: 'var(--green-100)' },
  warning: { label: '⚠️ Warning', bg: 'var(--warning-light)', color: '#92400e', border: '#fde68a' },
  urgent: { label: '🚨 Urgent', bg: 'var(--danger-light)', color: '#991b1b', border: '#fecaca' },
};

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', content: '', type: 'info' });
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchAnnouncements = () => {
    api.get('/announcements')
      .then(res => setAnnouncements(res.data.announcements))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return toast.error('Title and content are required');
    setSubmitting(true);
    try {
      const res = await api.post('/announcements', form);
      setAnnouncements([res.data.announcement, ...announcements]);
      setForm({ title: '', content: '', type: 'info' });
      setShowForm(false);
      toast.success('Announcement published! 📢');
    } catch {
      toast.error('Failed to publish announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      setAnnouncements(announcements.filter(a => a._id !== id));
      toast.success('Announcement deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          <div className="page-header-row">
            <div>
              <h1>Announcements</h1>
              <p>Broadcast important updates to all EmpowerHub users</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Cancel' : '📢 New Announcement'}
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <div className="card" style={{ marginBottom: '28px', borderLeft: '4px solid var(--green-500)' }}>
              <div className="card-header">
                <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>📢 Create Announcement</h3>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Title *</label>
                      <input className="form-input" placeholder="Announcement title..."
                        value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Type</label>
                      <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                        {Object.entries(TYPE_CONFIG).map(([key, val]) => (
                          <option key={key} value={key}>{val.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Content *</label>
                    <textarea className="form-textarea" rows={4} placeholder="Write the announcement details here..."
                      value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />
                  </div>

                  {/* Preview */}
                  {(form.title || form.content) && (
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '6px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Preview</div>
                      <div style={{
                        padding: '14px 18px', borderRadius: 'var(--radius-sm)',
                        background: TYPE_CONFIG[form.type].bg,
                        border: `1px solid ${TYPE_CONFIG[form.type].border}`,
                        color: TYPE_CONFIG[form.type].color,
                        fontSize: '14px',
                        display: 'flex', alignItems: 'flex-start', gap: '10px'
                      }}>
                        <span>📢</span>
                        <div>
                          <strong>{form.title}</strong>{form.content && `: ${form.content}`}
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? '⏳ Publishing...' : '📤 Publish Announcement'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Announcements List */}
          {loading ? (
            <div className="flex-center" style={{ padding: '64px' }}><div className="spinner"></div></div>
          ) : announcements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📢</div>
              <h3>No Announcements Yet</h3>
              <p>Post your first announcement to inform all platform users.</p>
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create First Announcement</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {announcements.map(ann => {
                const config = TYPE_CONFIG[ann.type] || TYPE_CONFIG.info;
                return (
                  <div key={ann._id} className="card" style={{ borderLeft: `4px solid ${config.border}` }}>
                    <div className="card-body">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                            <span style={{
                              padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: '700',
                              background: config.bg, color: config.color, border: `1px solid ${config.border}`
                            }}>{config.label}</span>
                            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                              {new Date(ann.createdAt).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '16px', fontFamily: 'var(--font-body)', marginBottom: '6px' }}>{ann.title}</h4>
                          <p style={{ fontSize: '14px', color: 'var(--gray-600)', lineHeight: '1.6' }}>{ann.content}</p>
                          {ann.createdBy && (
                            <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '8px' }}>
                              Posted by: {ann.createdBy.name}
                            </div>
                          )}
                        </div>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ann._id)}>🗑️ Delete</button>
                      </div>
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
