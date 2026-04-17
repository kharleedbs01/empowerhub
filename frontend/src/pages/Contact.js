import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success('Message sent! We will respond within 2 business days.');
    setForm({ name: '', email: '', subject: '', message: '' });
    setSubmitting(false);
  };

  return (
    <div>
      <Navbar />
      <div className="page-content">
        <section style={{ background: 'linear-gradient(135deg, var(--green-900), var(--blue-900))', padding: '72px 0', color: 'white' }}>
          <div className="container">
            <div className="hero-badge" style={{ marginBottom: '20px' }}>📬 Contact Us</div>
            <h1 style={{ fontSize: '44px', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Get in Touch</h1>
            <p style={{ fontSize: '17px', opacity: 0.8, maxWidth: '500px' }}>
              Have questions about programs, applications, or the platform? We're here to help.
            </p>
          </div>
        </section>

        <section className="section" style={{ background: 'white' }}>
          <div className="container">
            <div className="grid-2" style={{ gap: '48px', alignItems: 'start' }}>
              {/* Form */}
              <div>
                <h2 style={{ fontSize: '28px', marginBottom: '24px' }}>Send a Message</h2>
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" placeholder="khaleed Biliamin" value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input className="form-input" type="email" placeholder="biliaminkhalid2002@gmail.com" value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <select className="form-select" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required>
                      <option value="">Select a subject</option>
                      <option>Application Status Inquiry</option>
                      <option>Program Information</option>
                      <option>Technical Support</option>
                      <option>Complaint / Feedback</option>
                      <option>Partnership Inquiry</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <textarea className="form-textarea" rows={6} placeholder="Describe your inquiry in detail..."
                      value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required style={{ minHeight: '150px' }} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? '⏳ Sending...' : '📤 Send Message'}
                  </button>
                </form>
              </div>

              {/* Info */}
              <div>
                <h2 style={{ fontSize: '28px', marginBottom: '24px' }}>Contact Information</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    { icon: '📍', title: 'Office Address', lines: ['Federal Ministry of Youth and Sports', 'Area 1, Garki, Abuja', 'FCT, Nigeria'] },
                    { icon: '📞', title: 'Phone Numbers', lines: ['070-EMPOWER (0706-4444-737)', '+234 706 4444 737', 'Mon–Fri, 8:00AM – 5:00PM'] },
                    { icon: '📧', title: 'Email Addresses', lines: ['biliaminkhalid2002@gmail.com', 'support@empowerhub.gov.ng', 'admin@empowerhub.gov.ng'] },
                  ].map(item => (
                    <div key={item.title} className="card" style={{ padding: '20px', display: 'flex', gap: '16px' }}>
                      <div style={{ fontSize: '28px', flexShrink: 0 }}>{item.icon}</div>
                      <div>
                        <h4 style={{ marginBottom: '8px', fontSize: '15px' }}>{item.title}</h4>
                        {item.lines.map((line, i) => (
                          <p key={i} style={{ fontSize: '13px', color: 'var(--gray-600)', lineHeight: '1.8' }}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="alert alert-info" style={{ marginTop: '24px' }}>
                  <span>⏱️</span>
                  <div>
                    <strong>Response Time:</strong> We typically respond within 1–2 business days. For urgent application matters, please call our hotline directly.
                  </div>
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
