import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ProgramDetails() {
  const { id } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/programs/${id}`)
      .then(res => setProgram(res.data.program))
      .catch(() => setError('Program not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div><Navbar />
      <div className="page-content flex-center" style={{ minHeight: '60vh' }}><div className="spinner"></div></div>
    </div>
  );

  if (error || !program) return (
    <div><Navbar />
      <div className="page-content container section">
        <div className="empty-state">
          <div className="empty-icon">⚠️</div>
          <h3>Program Not Found</h3>
          <p>This program may have been removed or the link is incorrect.</p>
          <Link to="/programs" className="btn btn-primary">← Browse Programs</Link>
        </div>
      </div>
    </div>
  );

  const deadline = new Date(program.deadline);
  const isExpired = deadline < new Date();
  const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div>
      <Navbar />
      <div className="page-content">
        {/* Hero */}
        <div style={{ background: 'linear-gradient(135deg, var(--green-800), var(--blue-900))', padding: '60px 0', color: 'white' }}>
          <div className="container">
            <Link to="/programs" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '16px', display: 'inline-block' }}>
              ← Back to Programs
            </Link>
            <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--green-300)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>
              {program.category}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '40px', marginBottom: '16px', maxWidth: '700px' }}>{program.title}</h1>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', fontSize: '14px', opacity: 0.85 }}>
              {program.location && <span>📍 {program.location}</span>}
              {program.duration && <span>⏱️ {program.duration}</span>}
              {program.slots && <span>👥 {program.slots} slots</span>}
              <span style={{ color: isExpired ? '#f87171' : daysLeft <= 7 ? '#fbbf24' : 'var(--green-300)' }}>
                📅 {isExpired ? 'Application Closed' : `${daysLeft} days left`}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <section className="section">
          <div className="container">
            <div className="grid-2" style={{ gap: '40px', alignItems: 'start' }}>
              {/* Main */}
              <div>
                <div className="card" style={{ marginBottom: '24px' }}>
                  <div className="card-header"><h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>📋 About This Program</h3></div>
                  <div className="card-body">
                    <p style={{ lineHeight: '1.8', color: 'var(--gray-700)' }}>{program.description}</p>
                  </div>
                </div>

                <div className="card" style={{ marginBottom: '24px' }}>
                  <div className="card-header"><h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>✅ Eligibility Requirements</h3></div>
                  <div className="card-body">
                    <p style={{ lineHeight: '1.8', color: 'var(--gray-700)', whiteSpace: 'pre-line' }}>{program.requirements}</p>
                  </div>
                </div>

                {program.benefits && (
                  <div className="card">
                    <div className="card-header"><h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700' }}>🎁 Benefits</h3></div>
                    <div className="card-body">
                      <p style={{ lineHeight: '1.8', color: 'var(--gray-700)', whiteSpace: 'pre-line' }}>{program.benefits}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div>
                <div className="card" style={{ marginBottom: '20px' }}>
                  <div className="card-body">
                    <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: '700', marginBottom: '20px' }}>Application Summary</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {[
                        { label: 'Status', value: isExpired ? '⛔ Closed' : '✅ Open', color: isExpired ? 'var(--danger)' : 'var(--green-600)' },
                        { label: 'Deadline', value: deadline.toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' }) },
                        { label: 'Available Slots', value: `${program.slots || 'Unlimited'}` },
                        { label: 'Duration', value: program.duration || 'TBD' },
                        { label: 'Location', value: program.location || 'Nationwide' },
                        { label: 'Category', value: program.category },
                      ].map(item => (
                        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
                          <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{item.label}</span>
                          <span style={{ fontSize: '13px', fontWeight: '600', color: item.color || 'var(--gray-800)' }}>{item.value}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: '24px' }}>
                      {isExpired ? (
                        <div className="alert alert-danger">This program is no longer accepting applications.</div>
                      ) : isAuthenticated() ? (
                        <Link to={`/dashboard/apply/${program._id}`} className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
                          🚀 Apply Now
                        </Link>
                      ) : (
                        <div>
                          <div className="alert alert-info" style={{ marginBottom: '12px' }}>Please login to apply for this program.</div>
                          <Link to="/login" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>🔐 Login to Apply</Link>
                          <Link to="/register" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}>Create Free Account</Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="alert alert-info">
                  <span>ℹ️</span>
                  <span>Applications are reviewed within 5–7 business days. You'll be notified via your dashboard.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
