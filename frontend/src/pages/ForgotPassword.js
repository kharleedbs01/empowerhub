import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email address');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
      toast.success('Reset link generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, var(--green-900) 0%, var(--blue-900) 100%)',
      padding: '24px', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      <div style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>🇳🇬</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: '700', color: 'white' }}>EmpowerHub</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', letterSpacing: '0.1em' }}>NIGERIA EMPOWERMENT PORTAL</div>
            </div>
          </Link>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
          {!result ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔐</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '8px' }}>Forgot Password?</h2>
                <p style={{ color: 'var(--gray-500)', fontSize: '14px', lineHeight: '1.6' }}>
                  No problem! Enter your registered email address below and we'll generate a password reset link for you.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
                  {loading ? '⏳ Generating Link...' : '📧 Generate Reset Link'}
                </button>
              </form>

              <div className="divider" />
              <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--gray-600)' }}>
                Remember your password?{' '}
                <Link to="/login" style={{ color: 'var(--green-600)', fontWeight: '600' }}>Sign in →</Link>
              </p>
            </>
          ) : (
            /* Success State */
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>✅</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '12px', color: 'var(--green-700)' }}>
                Reset Link Ready!
              </h2>
              <p style={{ color: 'var(--gray-600)', fontSize: '14px', marginBottom: '24px', lineHeight: '1.7' }}>
                {result.message}
              </p>

              {/* Demo: show the token since we have no email server */}
              {result.resetToken && (
                <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '20px', textAlign: 'left' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                    🔧 Demo Mode — Reset Link
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '10px' }}>
                    {result.note}
                  </div>
                  <Link
                    to={`/reset-password/${result.resetToken}`}
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    🔗 Click to Reset Password
                  </Link>
                </div>
              )}

              <div className="alert alert-info" style={{ textAlign: 'left', fontSize: '13px' }}>
                ⏰ This reset link expires in <strong>30 minutes</strong>. If you don't use it in time, please request a new one.
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-secondary" onClick={() => setResult(null)} style={{ flex: 1 }}>
                  ← Try Another Email
                </button>
                <Link to="/login" className="btn btn-primary" style={{ flex: 1 }}>Back to Login</Link>
              </div>
            </div>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>← Back to Home</Link>
        </p>
      </div>
    </div>
  );
}
