import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const { token } = useParams();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword)
      return toast.error('Passwords do not match');
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password: form.password });
      login(data.user, data.token);
      setSuccess(true);
      toast.success('Password reset successfully! 🎉');
      setTimeout(() => navigate(data.user.role === 'admin' ? '/admin' : '/dashboard'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const strength = (pwd) => {
    if (!pwd) return { level: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const levels = [
      { level: 0, label: '', color: '' },
      { level: 1, label: 'Weak', color: 'var(--danger)' },
      { level: 2, label: 'Fair', color: 'var(--warning)' },
      { level: 3, label: 'Good', color: 'var(--blue-500)' },
      { level: 4, label: 'Strong', color: 'var(--green-500)' },
      { level: 5, label: 'Very Strong', color: 'var(--green-600)' },
    ];
    return levels[Math.min(score, 5)];
  };

  const pwdStrength = strength(form.password);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, var(--green-900) 0%, var(--blue-900) 100%)',
      padding: '24px', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      <div style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}>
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
          {success ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '12px', color: 'var(--green-700)' }}>Password Reset!</h2>
              <p style={{ color: 'var(--gray-600)', fontSize: '14px', marginBottom: '24px' }}>
                Your password has been reset successfully. Redirecting you to your dashboard...
              </p>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔑</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '8px' }}>Set New Password</h2>
                <p style={{ color: 'var(--gray-500)', fontSize: '14px' }}>
                  Choose a strong password for your EmpowerHub account.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="Enter new password (min. 6 characters)"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    autoFocus
                  />
                  {/* Password strength bar */}
                  {form.password && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                        {[1,2,3,4,5].map(i => (
                          <div key={i} style={{
                            flex: 1, height: '4px', borderRadius: '2px',
                            background: i <= pwdStrength.level ? pwdStrength.color : 'var(--gray-200)',
                            transition: 'all 0.3s'
                          }} />
                        ))}
                      </div>
                      {pwdStrength.label && (
                        <div style={{ fontSize: '12px', color: pwdStrength.color, fontWeight: '600' }}>
                          {pwdStrength.label} password
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="Repeat your new password"
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                    style={{
                      borderColor: form.confirmPassword
                        ? form.password === form.confirmPassword ? 'var(--green-500)' : 'var(--danger)'
                        : undefined
                    }}
                  />
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <div className="form-error">Passwords do not match</div>
                  )}
                  {form.confirmPassword && form.password === form.confirmPassword && (
                    <div style={{ fontSize: '12px', color: 'var(--green-600)', marginTop: '4px', fontWeight: '600' }}>✓ Passwords match</div>
                  )}
                </div>

                <div className="alert alert-info" style={{ fontSize: '12px', marginBottom: '16px' }}>
                  🔒 Tips for a strong password: Use at least 10 characters, mix uppercase, numbers, and special characters.
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading || form.password !== form.confirmPassword}
                  style={{ width: '100%' }}
                >
                  {loading ? '⏳ Resetting...' : '🔐 Reset Password'}
                </button>
              </form>

              <div className="divider" />
              <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--gray-600)' }}>
                <Link to="/login" style={{ color: 'var(--green-600)', fontWeight: '600' }}>← Back to Login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
