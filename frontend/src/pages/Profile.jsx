import { useState } from 'react';
import Layout from '../components/common/Layout';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/axios';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/UI';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const roleColor = {
    ADMIN: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    MANAGER: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    EMPLOYEE: 'text-brand-400 bg-brand-500/10 border-brand-500/30',
  }[user?.role] || 'text-slate-400';

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.newPassword.length < 8) return toast.error('Password must be at least 8 characters');

    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="My Profile" subtitle="Account information and settings">
      <div className="max-w-2xl space-y-6">
        {/* Profile card */}
        <div className="card p-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-2xl font-black text-white shadow-glow">
              {user?.name?.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-slate-400 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`badge border ${roleColor}`}>{user?.role}</span>
                {user?.employeeId && (
                  <span className="text-xs text-slate-500 font-mono">{user.employeeId}</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-700/50">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Department</p>
              <p className="text-sm font-medium text-white">{user?.department?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Manager</p>
              <p className="text-sm font-medium text-white">{user?.manager?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Member Since</p>
              <p className="text-sm font-medium text-white">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Status</p>
              <span className="badge badge-approved">Active</span>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="card p-6">
          <h3 className="font-semibold text-white mb-1">Change Password</h3>
          <p className="text-xs text-slate-400 mb-5">Use a strong password of at least 8 characters</p>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input" placeholder="Enter current password"
                value={form.currentPassword} onChange={e => setForm(p => ({ ...p, currentPassword: e.target.value }))} required />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" placeholder="At least 8 characters"
                value={form.newPassword} onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" placeholder="Re-enter new password"
                value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Spinner size="sm" /> : '🔐'} Update Password
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
