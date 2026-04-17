import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Youth Empowerment', 'Skill Acquisition', 'Job Opportunity', 'Entrepreneurship', 'Education', 'Agriculture'];

export default function AddProgram() {
  const [form, setForm] = useState({
    title: '', description: '', requirements: '', category: 'Youth Empowerment',
    deadline: '', slots: '', location: '', duration: '', benefits: '', isActive: true
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.requirements || !form.deadline) {
      return toast.error('Please fill all required fields');
    }
    setSubmitting(true);
    try {
      await api.post('/programs', { ...form, slots: form.slots ? Number(form.slots) : 100 });
      toast.success('Program created successfully! 🎉');
      navigate('/admin/programs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create program');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={true} />
        <main className="main-content">
          <div style={{ maxWidth: '760px' }}>
            <div className="page-header">
              <Link to="/admin/programs" style={{ fontSize: '13px', color: 'var(--gray-500)', marginBottom: '8px', display: 'inline-block' }}>
                ← Back to Programs
              </Link>
              <h1>Add New Program</h1>
              <p>Create a new empowerment program for Nigerian youth</p>
            </div>

            <div className="card">
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  {/* Basic Info */}
                  <h4 style={{ marginBottom: '16px', color: 'var(--gray-700)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📋 Basic Information</h4>

                  <div className="form-group">
                    <label className="form-label">Program Title *</label>
                    <input className="form-input" name="title" placeholder="e.g., N-Power Youth Empowerment Program 2024" value={form.title} onChange={handleChange} required />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Application Deadline *</label>
                      <input className="form-input" type="date" name="deadline" value={form.deadline} onChange={handleChange} required
                        min={new Date().toISOString().split('T')[0]} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Location / Coverage</label>
                      <input className="form-input" name="location" placeholder="e.g., Nationwide / Lagos State" value={form.location} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Duration</label>
                      <input className="form-input" name="duration" placeholder="e.g., 6 months / 1 year" value={form.duration} onChange={handleChange} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Available Slots</label>
                    <input className="form-input" type="number" name="slots" placeholder="e.g., 500" value={form.slots} onChange={handleChange} min={1} />
                  </div>

                  <div className="divider" />

                  <h4 style={{ marginBottom: '16px', color: 'var(--gray-700)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📝 Details</h4>

                  <div className="form-group">
                    <label className="form-label">Program Description *</label>
                    <textarea className="form-textarea" name="description" rows={5}
                      placeholder="Provide a detailed description of the program, its objectives, and what participants will gain..."
                      value={form.description} onChange={handleChange} required style={{ minHeight: '130px' }} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Eligibility Requirements *</label>
                    <textarea className="form-textarea" name="requirements" rows={5}
                      placeholder="List all requirements and eligibility criteria. E.g.:&#10;- Must be a Nigerian citizen aged 18–35&#10;- Must have completed secondary education&#10;- Must reside in Nigeria..."
                      value={form.requirements} onChange={handleChange} required style={{ minHeight: '130px' }} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Benefits & Offerings</label>
                    <textarea className="form-textarea" name="benefits" rows={4}
                      placeholder="Describe what participants will receive. E.g.:&#10;- Monthly stipend of ₦30,000&#10;- Skill training certificate&#10;- Laptop and tools provided..."
                      value={form.benefits} onChange={handleChange} style={{ minHeight: '110px' }} />
                  </div>

                  <div className="divider" />

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                    <input type="checkbox" id="isActive" name="isActive" checked={form.isActive} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--green-600)' }} />
                    <label htmlFor="isActive" style={{ fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>
                      Publish immediately (make visible to applicants)
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ flex: 1 }}>
                      {submitting ? '⏳ Creating...' : '✅ Create Program'}
                    </button>
                    <Link to="/admin/programs" className="btn btn-secondary btn-lg">Cancel</Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
