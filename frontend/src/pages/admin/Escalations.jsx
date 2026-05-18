import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { EmptyState, Spinner } from '../../components/common/UI';
import { adminAPI } from '../../api/axios';
import toast from 'react-hot-toast';

export default function Escalations() {
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [resolvingId, setResolvingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getEscalationLogs({ status: filter || undefined });
      setEscalations(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load escalations');
      setEscalations([]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const resolveEscalation = async (id) => {
    setResolvingId(id);
    try {
      await adminAPI.resolveEscalation(id);
      toast.success('Escalation resolved');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resolve escalation');
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <Layout title="Escalation Monitor" subtitle="Track and resolve goal escalations">
      <div className="flex gap-2 mb-6">
        {['PENDING', 'ESCALATED', 'RESOLVED', ''].map((s, i) => (
          <button key={i} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
            {['Pending', 'Escalated', 'Resolved', 'All'][i]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="card p-4 skeleton h-20" />)}</div>
      ) : escalations.length === 0 ? (
        <EmptyState icon="🎉" title="No escalations" description="No escalations in this status." />
      ) : (
        <div className="space-y-3">
          {escalations.map(e => (
            <div key={e.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`badge ${e.status === 'PENDING' ? 'badge-submitted' : 'badge-approved'}`}>{e.status}</span>
                    <span className="text-xs text-slate-500">{new Date(e.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm font-medium text-white mb-1">Goal: {e.goal?.title}</p>
                  <p className="text-xs text-slate-400 mb-2">
                    From: <span className="text-slate-300">{e.fromUser?.name}</span> →
                    To: <span className="text-slate-300">{e.toUser?.name}</span>
                  </p>
                  <p className="text-xs text-slate-400 bg-slate-700/30 rounded-lg p-2">{e.reason}</p>
                </div>
                {e.status !== 'RESOLVED' && (
                  <button
                    className="btn-success btn-sm flex-shrink-0"
                    onClick={() => resolveEscalation(e.id)}
                    disabled={resolvingId === e.id}
                  >
                    {resolvingId === e.id ? <Spinner size="sm" /> : null} Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
