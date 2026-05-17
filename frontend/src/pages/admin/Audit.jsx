import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { EmptyState, SkeletonCard } from '../../components/common/UI';
import { adminAPI } from '../../api/axios';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAuditLogs({ action: filter || undefined });
      setLogs(res.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const actions = ['GOAL_CREATED', 'GOAL_UPDATED', 'GOAL_SUBMITTED', 'GOAL_APPROVED', 'GOAL_REJECTED', 'CHECKIN_SUBMITTED', 'CHECKIN_REVIEWED'];

  return (
    <Layout title="Audit Trail" subtitle="Immutable log of system actions">
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button onClick={() => setFilter('')} className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === '' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
          All Actions
        </button>
        {actions.map(a => (
          <button key={a} onClick={() => setFilter(a)} className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === a ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
            {a.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="card p-4 skeleton h-16" />)}</div>
      ) : logs.length === 0 ? (
        <EmptyState icon="🔍" title="No logs found" description="No audit logs match the current filter." />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="table-header">Timestamp</th>
                <th className="table-header">User</th>
                <th className="table-header">Action</th>
                <th className="table-header">Target Goal</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="table-row">
                  <td className="table-cell whitespace-nowrap text-xs text-slate-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="table-cell font-medium text-white">{log.user?.name || 'System'}</td>
                  <td className="table-cell">
                    <span className="badge bg-slate-700 text-slate-300">{log.action}</span>
                  </td>
                  <td className="table-cell text-slate-300 max-w-xs truncate">{log.goal?.title || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
