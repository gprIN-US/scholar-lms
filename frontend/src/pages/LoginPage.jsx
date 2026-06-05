import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError('Incorrect username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left decorative panel */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12"
        style={{ background: '#1a1915' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#d97706' }}>
            <GraduationCap size={20} color="white" />
          </div>
          <span className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#f4f3f0' }}>
            Scholar
          </span>
        </div>

        <div>
          <blockquote
            className="text-4xl leading-snug mb-6"
            style={{ fontFamily: 'Playfair Display, serif', color: '#f4f3f0' }}
          >
            "Learning is not attained by chance, it must be sought for with ardor and attended with diligence."
          </blockquote>
          <p className="text-sm" style={{ color: '#8f8a7b' }}>Abigail Adams</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[['150+', 'Courses'], ['2K+', 'Students'], ['98%', 'Satisfaction']].map(([num, label]) => (
            <div key={label} className="text-center p-4 rounded-xl" style={{ background: '#252318' }}>
              <div className="text-2xl font-bold" style={{ color: '#d97706', fontFamily: 'Playfair Display, serif' }}>{num}</div>
              <div className="text-xs mt-1" style={{ color: '#8f8a7b' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#d97706' }}>
              <GraduationCap size={16} color="white" />
            </div>
            <span className="font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Scholar</span>
          </div>

          <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
            Welcome back
          </h2>
          <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
            Sign in to continue your learning journey
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Username
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{ background: 'white', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                onFocus={(e) => e.target.style.borderColor = '#d97706'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                placeholder="Enter your username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2.5 pr-10 rounded-lg text-sm outline-none transition-all"
                  style={{ background: 'white', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  onFocus={(e) => e.target.style.borderColor = '#d97706'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-medium text-sm transition-all mt-2"
              style={{
                background: loading ? '#e8e6df' : '#d97706',
                color: loading ? 'var(--text-muted)' : 'white',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm mt-6 text-center" style={{ color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#d97706', fontWeight: 500 }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
