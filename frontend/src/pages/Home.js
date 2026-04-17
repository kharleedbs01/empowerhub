import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProgramCard from '../components/ProgramCard';
import api from '../utils/api';

export default function Home() {
  const [programs, setPrograms] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progRes, annRes] = await Promise.all([
          api.get('/programs?active=true'),
          api.get('/announcements')
        ]);
        setPrograms(progRes.data.programs.slice(0, 3));
        setAnnouncements(annRes.data.announcements.slice(0, 1));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <Navbar />

      {/* Announcement Bar */}
      {announcements[0] && (
        <div className="announcement-bar info" style={{ marginTop: 'var(--nav-height)' }}>
          <span>📢</span>
          <strong>{announcements[0].title}:</strong> {announcements[0].content}
        </div>
      )}

      {/* Hero */}
      <section className="hero" style={{ marginTop: announcements[0] ? 0 : 'var(--nav-height)' }}>
        <div className="container">
          <div className="hero-content">
            <div className="brand-icon" style={{ display: 'flex', alignItems: 'center' }}>
  <img 
    src="/images/logo.png" 
    alt="EmpowerHub Logo"
    style={{
      width: '70px',
      height: '70px',
      objectFit: 'contain',
      borderRadius: '10px'
    }}
  />
</div>
            <h1>
              Empowering Nigerian <span>Youth</span> for a Better Tomorrow
            </h1>
            <p>
              Access government-backed empowerment programs, skill acquisition training, job opportunities, and entrepreneurship support — all in one transparent platform.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Get Started Free →</Link>
              <Link to="/programs" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>
                Browse Programs
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">50+</div>
                <div className="hero-stat-label">Active Programs</div>
              </div>
              <div>
                <div className="hero-stat-value">10K+</div>
                <div className="hero-stat-label">Beneficiaries</div>
              </div>
              <div>
                <div className="hero-stat-value">36</div>
                <div className="hero-stat-label">States Covered</div>
              </div>
              <div>
                <div className="hero-stat-value">₦2B+</div>
                <div className="hero-stat-label">Disbursed</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', marginBottom: '12px' }}>Program Categories</h2>
            <p style={{ color: 'var(--gray-500)', fontSize: '16px', maxWidth: '560px', margin: '0 auto' }}>
              Explore diverse opportunities designed to uplift Nigerian youth across all sectors
            </p>
          </div>
          <div className="grid-3" style={{ gap: '20px' }}>
            {[
              { icon: '🚀', title: 'Youth Empowerment', desc: 'Leadership training and civic engagement programs for young Nigerians aged 18-35.' },
              { icon: '🛠️', title: 'Skill Acquisition', desc: 'Technical and vocational training programs in high-demand trades and industries.' },
              { icon: '💼', title: 'Job Opportunities', desc: 'Direct employment pipelines and job placement assistance with partner organizations.' },
              { icon: '💡', title: 'Entrepreneurship', desc: 'Business grants, mentorship, and startup support for aspiring entrepreneurs.' },
              { icon: '🎓', title: 'Education', desc: 'Scholarship programs and educational support for tertiary institutions nationwide.' },
              { icon: '🌾', title: 'Agriculture', desc: 'Modern farming techniques, equipment support, and agribusiness development.' },
            ].map(cat => (
              <Link to="/programs" key={cat.title} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: '28px', textAlign: 'center', cursor: 'pointer' }}>
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>{cat.icon}</div>
                  <h4 style={{ fontSize: '16px', marginBottom: '8px', color: 'var(--gray-900)' }}>{cat.title}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)', lineHeight: '1.6' }}>{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Programs */}
      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '32px', marginBottom: '6px' }}>Featured Programs</h2>
              <p style={{ color: 'var(--gray-500)' }}>Latest empowerment opportunities open for applications</p>
            </div>
            <Link to="/programs" className="btn btn-secondary">View All Programs →</Link>
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '48px' }}><div className="spinner"></div></div>
          ) : programs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Programs Yet</h3>
              <p>Check back soon for empowerment opportunities.</p>
            </div>
          ) : (
            <div className="grid-programs">
              {programs.map(p => <ProgramCard key={p._id} program={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', marginBottom: '12px' }}>How It Works</h2>
            <p style={{ color: 'var(--gray-500)', fontSize: '16px' }}>Simple steps to access life-changing opportunities</p>
          </div>
          <div className="grid-3">
            {[
              { step: '01', icon: '📝', title: 'Create Your Account', desc: 'Register with your valid Nigerian details to get started on the platform for free.' },
              { step: '02', icon: '🔍', title: 'Find a Program', desc: 'Browse programs by category, state, or deadline. Filter to find the best fit for you.' },
              { step: '03', icon: '🎯', title: 'Apply & Track', desc: 'Submit your application with required details and track its status in real-time.' },
            ].map(item => (
              <div key={item.step} style={{ textAlign: 'center', padding: '32px 24px' }}>
                <div style={{
                  width: '64px', height: '64px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--green-500), var(--blue-600))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px', fontSize: '28px'
                }}>{item.icon}</div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--green-600)', letterSpacing: '0.1em', marginBottom: '8px' }}>STEP {item.step}</div>
                <h4 style={{ fontSize: '18px', marginBottom: '10px' }}>{item.title}</h4>
                <p style={{ fontSize: '14px', color: 'var(--gray-500)', lineHeight: '1.7' }}>{item.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Join EmpowerHub Today →</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, var(--green-800), var(--blue-900))', padding: '72px 0', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: '40px', marginBottom: '16px' }}>Ready to Transform Your Life?</h2>
          <p style={{ fontSize: '17px', opacity: 0.8, marginBottom: '32px', maxWidth: '520px', margin: '0 auto 32px' }}>
            Join over 10,000 Nigerian youth who have already benefited from our empowerment programs.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
            <Link to="/contact" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
