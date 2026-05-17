import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/UI';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (email) => {
    setForm({ email, password: 'Password@123' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-950/50 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 shadow-glow-lg mb-4">
            <span className="text-white font-black text-2xl">AQ</span>
          </div>
          <h1 className="text-2xl font-bold text-white">AtomQuest</h1>
          <p className="text-slate-400 text-sm mt-1">Goal Setting & Tracking Portal</p>
        </div>

        {/* Form card */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-white mb-6">Sign In</h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@atomquest.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                required
              />
            </div>
            <button
              id="login-btn"
              type="submit"
              className="btn-primary btn-lg w-full mt-2"
              disabled={loading}
            >
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick demo login */}
          <div className="mt-6 pt-5 border-t border-slate-700/50">
            <p className="text-xs text-slate-500 text-center mb-3 font-medium uppercase tracking-wider">Demo Quick Access</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'Admin', email: 'admin@atomquest.com', color: 'border-purple-500/30 text-purple-300 hover:bg-purple-500/10' },
                { role: 'Manager', email: 'manager@atomquest.com', color: 'border-amber-500/30 text-amber-300 hover:bg-amber-500/10' },
                { role: 'Employee', email: 'john.doe@atomquest.com', color: 'border-brand-500/30 text-brand-300 hover:bg-brand-500/10' },
              ].map(({ role, email, color }) => (
                <button
                  key={role}
                  type="button"
                  id={`quick-login-${role.toLowerCase()}`}
                  onClick={() => quickLogin(email)}
                  className={`text-xs py-2 px-3 rounded-lg border transition-all ${color}`}
                >
                  {role}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-600 text-center mt-2">Password: Password@123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
