import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import { StatCard, SkeletonCard, EmptyState, ProgressBar } from '../../components/common/UI';
import { adminAPI, goalsAPI } from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [unapproved, setUnapproved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, unapprRes] = await Promise.all([adminAPI.getOrgStats(), goalsAPI.getTeamGoals({ status: 'SUBMITTED' })]);
        setStats(statsRes.data.data);
        setUnapproved(unapprRes.data.data?.slice(0, 5) || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  return (
    <Layout title="Admin Dashboard" subtitle="Organization-wide goal management">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />) : <>
          <StatCard icon="👤" label="Active Users" value={stats?.totalUsers} color="brand" />
          <StatCard icon="🎯" label="Total Goals" value={stats?.totalGoals} color="purple" />
          <StatCard icon="⏳" label="Pending Approvals" value={stats?.pendingApprovals} color="amber" />
          <StatCard icon="🔒" label="Locked Goals" value={stats?.lockedGoals} color="emerald" />
        </>}
      </div>

      {/* Goal status distribution */}
      {!loading && stats?.goalsByStatus && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
          {Object.entries(stats.goalsByStatus).map(([status, count]) => {
            const colors = { DRAFT: 'slate', SUBMITTED: 'amber', APPROVED: 'emerald', REJECTED: 'red', LOCKED: 'brand' };
            const icons = { DRAFT: '📝', SUBMITTED: '📤', APPROVED: '✅', REJECTED: '↩️', LOCKED: '🔒' };
            return (
              <div key={status} className="card p-4 text-center">
                <div className="text-2xl mb-1">{icons[status] || '•'}</div>
                <div className="text-xl font-bold text-white">{count}</div>
                <div className="text-xs text-slate-400 mt-0.5">{status}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick links */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {[
          { href: '/admin/users', icon: '👥', title: 'Manage Users', desc: 'Create, update and manage employee accounts', color: 'brand' },
          { href: '/admin/cycles', icon: '🔄', title: 'Cycle Management', desc: 'Configure goal-setting and check-in windows', color: 'purple' },
          { href: '/admin/escalations', icon: '🚨', title: 'Escalations', desc: 'Monitor and resolve escalated goals', color: 'amber' },
        ].map(({ href, icon, title, desc, color }) => (
          <Link key={href} to={href} className="card-hover p-5 block group">
            <div className="text-3xl mb-3">{icon}</div>
            <h3 className="font-semibold text-white mb-1 group-hover:text-brand-400 transition-colors">{title}</h3>
            <p className="text-xs text-slate-400">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Unapproved goals */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title">⏳ Unapproved Goals</h2>
          <Link to="/admin/audit" className="text-xs text-brand-400 hover:text-brand-300">View Audit Log →</Link>
        </div>
        {loading ? <SkeletonCard /> : unapproved.length === 0 ? (
          <EmptyState icon="🎉" title="All goals reviewed" description="No submitted goals waiting for approval." />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-800/50 border-b border-slate-700/50">
                <tr>
                  <th className="table-header">Employee</th>
                  <th className="table-header">Goal</th>
                  <th className="table-header">Manager</th>
                  <th className="table-header">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {unapproved.map(g => (
                  <tr key={g.id} className="table-row">
                    <td className="table-cell font-medium text-white">{g.employee?.name}</td>
                    <td className="table-cell text-slate-300 max-w-xs truncate">{g.title}</td>
                    <td className="table-cell text-slate-400">{g.employee?.manager?.name || '—'}</td>
                    <td className="table-cell text-slate-500 text-xs">{g.submittedAt ? new Date(g.submittedAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
