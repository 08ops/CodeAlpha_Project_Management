import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: 380, background: 'var(--bg2)',
        border: '1px solid var(--border)', borderRadius: 20, padding: 36,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'Syne', fontSize: 32, fontWeight: 800, color: 'var(--accent3)', marginBottom: 4 }}>
            ● cluely
          </div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>
            {mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.3)',
            borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#f87171', marginBottom: 16,
          }}>{error}</div>
        )}

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Full name</label>
              <input
                value={form.name} onChange={set('name')} required placeholder="Alex Kim"
                style={inputStyle}
              />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email" value={form.email} onChange={set('email')} required
              placeholder="you@company.com" style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password" value={form.password} onChange={set('password')} required
              placeholder="••••••••" style={inputStyle}
            />
          </div>
          <button type="submit" disabled={loading} style={{
            width: '100%', background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 9, padding: '11px',
            fontSize: 14, fontWeight: 600, fontFamily: 'Syne', cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1, transition: 'all .15s',
          }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={{ marginTop: 20, fontSize: 13, color: 'var(--text3)', textAlign: 'center' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            style={{ color: 'var(--accent3)', cursor: 'pointer' }}
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </span>
        </div>

        {mode === 'login' && (
          <div style={{ marginTop: 20, background: 'var(--bg3)', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, fontWeight: 600, letterSpacing: 0.5 }}>DEMO ACCOUNTS</div>
            {['alex@cluely.app','sara@cluely.app','marcus@cluely.app'].map(email => (
              <div
                key={email}
                onClick={() => setForm({ email, password: 'password123', name: '' })}
                style={{ fontSize: 12, color: 'var(--accent3)', cursor: 'pointer', padding: '2px 0' }}
              >
                {email}
              </div>
            ))}
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>password: password123</div>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)',
  borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13.5, outline: 'none',
};
const labelStyle = { display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 };
