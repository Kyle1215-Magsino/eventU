import { useState } from 'react';
import { X, User, Mail, Lock, Hash, UserPlus } from 'lucide-react';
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

// Defined OUTSIDE component — prevents remount on every render
function Field({ label, icon: Icon, focused, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: c.sub }}>
        {label}
      </label>
      <div className="relative">
        <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: focused ? c.sub : c.deep }} />
        {children}
      </div>
    </div>
  );
}

export default function RegisterModal({ onRegister, onClose, onSwitchToLogin }) {
  const [form, setForm]       = useState({ name: '', email: '', password: '', student_number: '' });
  const [focused, setFocused] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const inputCls   = 'w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all';
  const inputStyle = (name) => ({
    border:          `1.5px solid ${focused === name ? c.sub : c.txt}`,
    color:           c.txt,
    backgroundColor: '#FFFFFF',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstError = data.errors
          ? Object.values(data.errors)[0]?.[0]
          : null;
        throw new Error(firstError || data.message || 'Registration failed');
      }
      onRegister(data);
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
        style={{ backgroundColor: 'white', border: `1px solid ${c.soft}`, maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Top gradient bar */}
        <div className="h-1.5 w-full" style={{ background: `linear-gradient(to right, ${c.txt}, ${c.deep}, ${c.mid})` }} />

        <div className="p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <img src="/usg-logo.png" alt="USG" className="w-10 h-10 rounded-full" onError={e => (e.currentTarget.style.display = 'none')} />
              <div>
                <h2 className="text-xl font-bold leading-tight" style={{ color: c.txt }}>Student Registration</h2>
                <p className="text-xs mt-0.5" style={{ color: c.body }}>Create your U-EventTrack student account</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg transition-colors hover:bg-gray-100" style={{ color: c.body }}>
              <X size={18} />
            </button>
          </div>

          {/* Student-only notice */}
          <div className="mb-5 rounded-xl px-4 py-3 text-sm" style={{ backgroundColor: c.light, color: c.body, border: `1px solid ${c.soft}` }}>
            <span className="font-semibold" style={{ color: c.txt }}>Students only.</span>{' '}
            Your Student ID must already be registered by an administrator before you can create an account.
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Student ID" icon={Hash} focused={focused === 'student_number'}>
              <input
                name="student_number" value={form.student_number} onChange={handleChange} required
                placeholder="e.g. 2021-00123"
                className={inputCls} style={inputStyle('student_number')}
                onFocus={() => setFocused('student_number')}
                onBlur={()  => setFocused('')}
              />
            </Field>

            <Field label="Full name" icon={User} focused={focused === 'name'}>
              <input
                name="name" value={form.name} onChange={handleChange} required
                placeholder="Juan dela Cruz"
                className={inputCls} style={inputStyle('name')}
                onFocus={() => setFocused('name')}
                onBlur={()  => setFocused('')}
              />
            </Field>

            <Field label="Email address" icon={Mail} focused={focused === 'email'}>
              <input
                name="email" type="email" value={form.email} onChange={handleChange} required
                placeholder="you@example.com"
                className={inputCls} style={inputStyle('email')}
                onFocus={() => setFocused('email')}
                onBlur={()  => setFocused('')}
              />
            </Field>

            <Field label="Password" icon={Lock} focused={focused === 'password'}>
              <input
                name="password" type="password" value={form.password} onChange={handleChange}
                required minLength={6}
                placeholder="Min. 6 characters"
                className={inputCls} style={inputStyle('password')}
                onFocus={() => setFocused('password')}
                onBlur={()  => setFocused('')}
              />
            </Field>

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
              <UserPlus size={15} />
              {loading ? 'Creating account…' : 'Create Student Account'}
            </button>
          </form>

          <p className="text-center text-sm mt-7" style={{ color: c.body }}>
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="font-semibold hover:underline" style={{ color: c.sub }}>
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
