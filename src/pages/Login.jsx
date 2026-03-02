import { useState } from 'react';
import { X, Mail, Lock, LogIn } from 'lucide-react';
import { API_BASE } from '../config';

const c = {
  txt:   '#0B3D2E',
  sub:   '#0B3D2E',
  body:  '#2B2B2B',
  deep:  '#0B3D2E',
  mid:   '#0B3D2E',
  soft:  '#F9F6EE',
  light: '#F9F6EE',
};

export default function LoginModal({ onLogin, onClose, onSwitchToRegister }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [focused, setFocused]   = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const inputStyle = (name) => ({
    border: `1.5px solid ${focused === name ? c.sub : c.txt}`,
    color: c.txt,
    backgroundColor: '#FFFFFF',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server is unavailable. Please try again later.');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'white', border: `1px solid ${c.soft}` }}
      >
        {/* Top gradient bar */}
        <div className="h-1.5 w-full" style={{ background: `linear-gradient(to right, ${c.txt}, ${c.deep}, ${c.mid})` }} />

        <div className="p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-3">
              <img src="/usg-logo.png" alt="USG" className="w-10 h-10 rounded-full" onError={e => (e.currentTarget.style.display = 'none')} />
              <div>
                <h2 className="text-xl font-bold leading-tight" style={{ color: c.txt }}>Welcome back</h2>
                <p className="text-xs mt-0.5" style={{ color: c.body }}>Sign in to U-EventTrack</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg transition-colors hover:bg-gray-100" style={{ color: c.body }}>
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: c.sub }}>
                Email address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: c.deep }} />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle('email')}
                  onFocus={() => setFocused('email')}
                  onBlur={()  => setFocused('')}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: c.sub }}>
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: c.deep }} />
                <input
                  type="password" value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle('password')}
                  onFocus={() => setFocused('password')}
                  onBlur={()  => setFocused('')}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:-translate-y-0.5 mt-2"
              style={{ backgroundColor: c.txt, opacity: loading ? 0.75 : 1, boxShadow: `0 8px 24px -6px rgba(11,61,46,0.35)` }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = c.sub; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = c.txt; }}
            >
              <LogIn size={15} />
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm mt-7" style={{ color: c.body }}>
            Don't have an account?{' '}
            <button onClick={onSwitchToRegister} className="font-semibold hover:underline" style={{ color: c.sub }}>
              Create one
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
