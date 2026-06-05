import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { GraduationCap, BookOpen, Users } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '',
    password: '', password2: '', role: 'student',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password2) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      const errors = err.response?.data;
      if (errors) {
        const msg = Object.entries(errors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join(', ');
        setError(msg);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-lg animate-fade-in">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#d97706' }}>
            <GraduationCap size={18} color="white" />
          </div>
          <span className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Scholar</span>
        </div>

        <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
          Create your account
        </h2>
        <p className="mb-6" style={{ color: 'var(--text-muted)' }}>Join thousands of learners and instructors.</p>

        {error && (
          <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3' }}>
            {error}
          </div>
        )}

        {/* Role selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { value: 'student', label: 'Student', desc: 'Learn new skills', icon: <BookOpen size={18} /> },
            { value: 'instructor', label: 'Instructor', desc: 'Share your knowledge', icon: <Users size={18} /> },
          ].map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setForm({ ...form, role: r.value })}
              className="p-4 rounded-xl text-left transition-all border-2"
              style={{
                borderColor: form.role === r.value ? '#d97706' : 'var(--border)',
                background: form.role === r.value ? '#fffbeb' : 'white',
              }}
            >
              <div className="flex items-center gap-2 mb-1" style={{ color: form.role === r.value ? '#d97706' : 'var(--text-secondary)' }}>
                {r.icon}
                <span className="font-medium text-sm">{r.label}</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{r.desc}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" value={form.first_name} onChange={update('first_name')} placeholder="Alex" />
            <Field label="Last name" value={form.last_name} onChange={update('last_name')} placeholder="Johnson" />
          </div>
          <Field label="Username" value={form.username} onChange={update('username')} placeholder="alexj" required />
          <Field label="Email" type="email" value={form.email} onChange={update('email')} placeholder="alex@example.com" />
          <Field label="Password" type="password" value={form.password} onChange={update('password')} placeholder="Min. 6 characters" required />
          <Field label="Confirm password" type="password" value={form.password2} onChange={update('password2')} placeholder="Repeat password" required />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg font-medium text-sm mt-2"
            style={{
              background: loading ? '#e8e6df' : '#d97706',
              color: loading ? 'var(--text-muted)' : 'white',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm mt-5 text-center" style={{ color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#d97706', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, type = 'text', value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
        style={{ background: 'white', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        onFocus={(e) => e.target.style.borderColor = '#d97706'}
        onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
      />
    </div>
  );
}
