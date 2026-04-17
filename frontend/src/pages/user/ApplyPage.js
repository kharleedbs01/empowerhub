import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ApplyPage() {
  const { id } = useParams();
  const [program, setProgram] = useState(null);
  const [form, setForm] = useState({ motivation: '', experience: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progRes, appRes] = await Promise.all([
          api.get(`/programs/${id}`),
          api.get('/applications')
        ]);
        setProgram(progRes.data.program);
        const existing = appRes.data.applications.find(a => a.programId?._id === id || a.programId === id);
        if (existing) setAlreadyApplied(true);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.motivation.trim()) return toast.error('Please provide your motivation');
    setSubmitting(true);
    try {
      await api.post('/applications', { programId: id, ...form });
      toast.success('Application submitted successfully! 🎉');
      navigate('/dashboard/my-applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div><Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={false} />
        <main className="main-content flex-center"><div className="spinner"></div></main>
      </div>
    </div>
  );

  if (!program) return (
    <div><Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={false} />
        <main className="main-content">
          <div className="empty-state"><div className="empty-icon">⚠️</div><h3>Program Not Found</h3><Link to="/programs" className="btn btn-primary">Back to Programs</Link></div>
        </main>
      </div>
    </div>
  );

  const isExpired = new Date(program.deadline) < new Date();

  return (
    <div>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar isAdmin={false} />
        <main className="main-content">
          <div style={{ maxWidth: '680px' }}>
            {/* Back */}
            <Link to={`/programs/${id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', fontSize: '14px', marginBottom: '24px' }}>
              ← Back to Program Details
            </Link>

            {/* Program Info */}
            <div style={{
              background: 'linear-gradient(135deg, var(--green-700), var(--blue-800))',
              borderRadius: 'var(--radius-lg)', padding: '24px', color: 'white', marginBottom: '28px'
            }}>
              <div style={{ fontSize: '11px', fontWeight: '700', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Applying For</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '12px' }}>{program.title}</h2>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '13px', opacity: 0.85 }}>
                {program.category && <span>📂 {program.category}</span>}
                {program.location && <span>📍 {program.location}</span>}
                <span>📅 Deadline: {new Date(program.deadline).toLocaleDateString('en-NG')}</span>
              </div>
            </div>

            {/* Alerts */}
            {alreadyApplied && (
              <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
                ⚠️ You have already submitted an application for this program. Check your status in <Link to="/dashboard/my-applications" style={{ fontWeight: '700' }}>My Applications</Link>.
              </div>
            )}
            {isExpired && (
              <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
                ⛔ This program's application deadline has passed.
              </div>
            )}

            {/* Form */}
            {!alreadyApplied && !isExpired && (
              <div className="card">
                <div className="card-header">
                  <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>📝 Application Form</h3>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '4px' }}>Fill in the details below to submit your application</p>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    {/* Applicant info (pre-filled) */}
                    <div className="alert alert-info" style={{ marginBottom: '24px' }}>
                      👤 Applying as: <strong>{user?.name}</strong> ({user?.email})
                      {user?.state && ` — ${user.state}`}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Why do you want to join this program? *</label>
                      <textarea className="form-textarea" rows={5} placeholder="Describe your motivation, goals, and how this program will benefit you and your community..."
                        value={form.motivation} onChange={e => setForm({ ...form, motivation: e.target.value })} required style={{ minHeight: '140px' }} />
                      <div className="form-error" style={{ color: 'var(--gray-400)' }}>{form.motivation.length}/1000 characters</div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Relevant Experience or Background</label>
                      <textarea className="form-textarea" rows={4} placeholder="Share any relevant skills, education, work experience, or volunteer work that qualifies you for this program..."
                        value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} style={{ minHeight: '110px' }} />
                    </div>

                    <div className="alert alert-info" style={{ marginBottom: '24px' }}>
                      📌 By submitting this application, you confirm that all information provided is accurate and truthful. False information may lead to disqualification.
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ flex: 1 }}>
                        {submitting ? '⏳ Submitting...' : '🚀 Submit Application'}
                      </button>
                      <Link to="/programs" className="btn btn-secondary btn-lg">Cancel</Link>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
