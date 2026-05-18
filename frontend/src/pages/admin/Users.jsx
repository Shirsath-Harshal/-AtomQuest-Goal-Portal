import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { Modal, EmptyState, SkeletonCard, Spinner } from '../../components/common/UI';
import { adminAPI } from '../../api/axios';
import toast from 'react-hot-toast';

const ROLES = ['EMPLOYEE', 'MANAGER', 'ADMIN'];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'EMPLOYEE', employeeId: '', departmentId: '', managerId: '' });
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [uRes, dRes] = await Promise.all([adminAPI.getUsers({ search: debouncedSearch || undefined }), adminAPI.getDepartments()]);
      setUsers(uRes.data.data || []);
      setDepartments(dRes.data.data || []);
      setManagers((uRes.data.data || []).filter(u => u.role === 'MANAGER'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
      setUsers([]);
      setDepartments([]);
      setManagers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => { load(); }, [debouncedSearch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminAPI.createUser({ ...form, departmentId: form.departmentId || null, managerId: form.managerId || null });
      toast.success('User created successfully!');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'EMPLOYEE', employeeId: '', departmentId: '', managerId: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (user) => {
    try {
      await adminAPI.updateUser(user.id, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    }
  };

  return (
    <Layout title="User Management" subtitle="Manage employees, managers, and admins">
      <div className="flex items-center gap-3 mb-6">
        <input
          className="input max-w-sm"
          placeholder="Search by name, email, or ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn-primary btn-sm ml-auto" onClick={() => setShowForm(true)}>+ Add User</button>
      </div>

      {loading ? (
        <div className="space-y-2">{Array(5).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : users.length === 0 ? (
        <EmptyState icon="👤" title="No users found" action={<button className="btn-primary" onClick={() => setShowForm(true)}>Add First User</button>} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="table-header">User</th>
                <th className="table-header">Employee ID</th>
                <th className="table-header">Role</th>
                <th className="table-header">Department</th>
                <th className="table-header">Manager</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-600/30 flex items-center justify-center text-sm font-bold text-brand-300">
                        {u.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell font-mono text-slate-400">{u.employeeId || '—'}</td>
                  <td className="table-cell">
                    <span className={`badge ${u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-300' : u.role === 'MANAGER' ? 'bg-amber-500/20 text-amber-300' : 'bg-brand-500/20 text-brand-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="table-cell text-slate-400">{u.department?.name || '—'}</td>
                  <td className="table-cell text-slate-400">{u.manager?.name || '—'}</td>
                  <td className="table-cell">
                    <span className={`badge ${u.isActive ? 'badge-approved' : 'badge-rejected'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="table-cell">
                    <button className={`btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'} text-xs`} onClick={() => toggleActive(u)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add New User" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input className="input" placeholder="John Doe" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Employee ID</label>
              <input className="input" placeholder="AQ-EMP-001" value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" className="input" placeholder="john@atomquest.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Password *</label>
            <input type="password" className="input" placeholder="Min 8 characters" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input" value={form.departmentId} onChange={e => setForm(p => ({ ...p, departmentId: e.target.value }))}>
                <option value="">Select...</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Manager</label>
              <select className="input" value={form.managerId} onChange={e => setForm(p => ({ ...p, managerId: e.target.value }))}>
                <option value="">Select...</option>
                {users.filter(u => ['MANAGER', 'ADMIN'].includes(u.role)).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : '+'} Create User
            </button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
