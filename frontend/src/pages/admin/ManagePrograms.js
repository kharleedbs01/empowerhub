import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ManagePrograms() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchPrograms = () => {
    api.get('/programs').then(res => setPrograms(res.data.programs)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchPrograms(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this program? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await api.delete(`/programs/${id}`);
      toast.success('Program deleted');
      setPrograms(programs.filter(p => p._id !== id));
    } catch { toast.error('Failed to delete program'); }
    finally { setDeleting(null); }
  };

  const openEdit = (prog) => {
    setEditForm({
      title: prog.title, description: prog.description, requirements: prog.requirements,
      category: prog.category, deadline: prog.deadline?.split('T')[0],
      slots: prog.slots, location: prog.location, duration: prog.duration,
      benefits: prog.benefits, isActive: prog.isActive
    });
    setEditModal(prog._id);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/programs/${editModal}`, { ...editForm, slots: Number(editForm.slots) });
      setPrograms(programs.map(p => p._id === editModal ? res.data.program : p));
      toast.success('Program updated successfully');
      setEditModal(null);
    } catch { toast.error('Failed to update program'); }
    finally { setSaving(false); }
  };

  const toggleActive = async (prog) => {
    try {
      const res = await api.put(`/programs/${prog._id}`, { isActive: !prog.isActive });
      setPrograms(programs.map(p => p._id === prog._id ? res.data.program : p));
      toast.success(`Program ${res.data.program.isActive ? 'activated' : 'deactivated'}`);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          <div className="page-header-row">
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--gray-900)' }}>Manage Programs</h1>
              <p style={{ color: 'var(--gray-500)', marginTop: '4px' }}>{programs.length} total programs</p>
            </div>
            <Link to="/admin/programs/add" className="btn btn-primary">➕ Add New Program</Link>
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '64px' }}><div className="spinner"></div></div>
          ) : programs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Programs Created</h3>
              <p>Start adding empowerment programs for Nigerian youth.</p>
              <Link to="/admin/programs/add" className="btn btn-primary">Add First Program</Link>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Program Title</th>
                    <th>Category</th>
                    <th>Deadline</th>
                    <th>Slots</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {programs.map(prog => {
                    const isExpired = new Date(prog.deadline) < new Date();
                    return (
                      <tr key={prog._id}>
                        <td>
                          <div style={{ fontWeight: '600', fontSize: '14px', maxWidth: '280px' }}>{prog.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '2px' }}>
                            {prog.location || 'Nationwide'}
                          </div>
                        </td>
                        <td><span className="badge badge-info">{prog.category}</span></td>
                        <td style={{ fontSize: '13px', color: isExpired ? 'var(--danger)' : 'var(--gray-600)' }}>
                          {new Date(prog.deadline).toLocaleDateString('en-NG')}
                          {isExpired && <div style={{ fontSize: '11px' }}>Expired</div>}
                        </td>
                        <td style={{ fontSize: '13px' }}>{prog.slots || '—'}</td>
                        <td>
                          <button onClick={() => toggleActive(prog)}
                            className={`badge ${prog.isActive ? 'badge-approved' : 'badge-rejected'}`}
                            style={{ border: 'none', cursor: 'pointer', padding: '4px 12px' }}>
                            {prog.isActive ? '✅ Active' : '⛔ Inactive'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(prog)}>✏️ Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(prog._id)} disabled={deleting === prog._id}>
                              {deleting === prog._id ? '...' : '🗑️'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Edit Modal */}
          {editModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflow: 'auto' }}>
                <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>✏️ Edit Program</h3>
                  <button onClick={() => setEditModal(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--gray-400)' }}>✕</button>
                </div>
                <div style={{ padding: '24px 28px' }}>
                  <div className="form-group">
                    <label className="form-label">Title *</label>
                    <input className="form-input" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })}>
                        {['Youth Empowerment','Skill Acquisition','Job Opportunity','Entrepreneurship','Education','Agriculture'].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Deadline</label>
                      <input className="form-input" type="date" value={editForm.deadline} onChange={e => setEditForm({ ...editForm, deadline: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input className="form-input" value={editForm.location || ''} onChange={e => setEditForm({ ...editForm, location: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Slots</label>
                      <input className="form-input" type="number" value={editForm.slots || ''} onChange={e => setEditForm({ ...editForm, slots: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" rows={4} value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Requirements</label>
                    <textarea className="form-textarea" rows={4} value={editForm.requirements} onChange={e => setEditForm({ ...editForm, requirements: e.target.value })} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <input type="checkbox" checked={editForm.isActive} onChange={e => setEditForm({ ...editForm, isActive: e.target.checked })} style={{ width: '16px', height: '16px', accentColor: 'var(--green-600)' }} />
                    <label style={{ fontSize: '14px', fontWeight: '500' }}>Program is Active</label>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
                      {saving ? 'Saving...' : '✅ Save Changes'}
                    </button>
                    <button className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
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
