import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { EmptyState, Spinner, ProgressBar, Modal } from '../../components/common/UI';
import { checkinsAPI } from '../../api/axios';
import toast from 'react-hot-toast';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

export default function TeamCheckins() {
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quarter, setQuarter] = useState('Q1');
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await checkinsAPI.getTeamCheckins({ quarter });
      setCheckins(res.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [quarter]);

  const handleReview = async () => {
    setSubmitting(true);
    try {
      await checkinsAPI.reviewCheckin(selected.id, { managerComment: comment });
      toast.success('Review saved!');
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Team Check-ins" subtitle="Review quarterly achievements from your team">
      {/* Quarter tabs */}
      <div className="flex gap-2 mb-6">
        {QUARTERS.map(q => (
          <button key={q} onClick={() => setQuarter(q)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${quarter === q ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
            {q}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="card p-4 skeleton h-20" />)}</div>
      ) : checkins.length === 0 ? (
        <EmptyState icon="📭" title={`No check-ins for ${quarter}`} description="Your team hasn't submitted check-ins for this quarter yet." />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="table-header">Employee</th>
                <th className="table-header">Goal</th>
                <th className="table-header">Target</th>
                <th className="table-header">Achievement</th>
                <th className="table-header">Progress</th>
                <th className="table-header">Status</th>
                <th className="table-header">Reviewed</th>
                <th className="table-header">Action</th>
              </tr>
            </thead>
            <tbody>
              {checkins.map(c => (
                <tr key={c.id} className="table-row">
                  <td className="table-cell font-medium text-white">{c.user?.name}</td>
                  <td className="table-cell max-w-xs">
                    <p className="truncate">{c.goal?.title}</p>
                  </td>
                  <td className="table-cell font-mono">{parseFloat(c.goal?.target)}</td>
                  <td className="table-cell font-mono text-brand-400 font-bold">{parseFloat(c.actualAchievement)}</td>
                  <td className="table-cell w-32">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={parseFloat(c.progressScore || 0)} className="flex-1" />
                      <span className="text-xs w-8">{parseFloat(c.progressScore || 0).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${c.status === 'COMPLETED' ? 'badge-approved' : c.status === 'ON_TRACK' ? 'badge-submitted' : 'badge-draft'}`}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="table-cell">
                    {c.managerReviewedAt ? (
                      <span className="text-xs text-emerald-400">✓ Reviewed</span>
                    ) : (
                      <span className="text-xs text-amber-400">Pending</span>
                    )}
                  </td>
                  <td className="table-cell">
                    <button className="btn-ghost btn-sm" onClick={() => { setSelected(c); setComment(c.managerComment || ''); }}>
                      {c.managerReviewedAt ? 'View' : 'Review'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Add Check-in Comment">
        {selected && (
          <div className="space-y-4">
            <div className="bg-slate-700/30 rounded-xl p-4">
              <p className="text-sm font-semibold text-white">{selected.goal?.title}</p>
              <p className="text-xs text-slate-400 mt-1">Employee: {selected.user?.name}</p>
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div className="text-center">
                  <p className="text-xs text-slate-500">Target</p>
                  <p className="font-bold text-white">{parseFloat(selected.goal?.target)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500">Achievement</p>
                  <p className="font-bold text-brand-400">{parseFloat(selected.actualAchievement)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500">Score</p>
                  <p className="font-bold text-emerald-400">{parseFloat(selected.progressScore || 0).toFixed(1)}%</p>
                </div>
              </div>
              {selected.employeeComment && (
                <div className="mt-3 text-xs text-slate-400 bg-slate-800/50 rounded-lg p-2">
                  <span className="font-medium text-slate-300">Employee note: </span>{selected.employeeComment}
                </div>
              )}
            </div>
            <div>
              <label className="label">Manager Comment</label>
              <textarea className="input h-24 resize-none" placeholder="Provide feedback on this check-in..."
                value={comment} onChange={e => setComment(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button className="btn-primary flex-1" onClick={handleReview} disabled={submitting}>
                {submitting ? <Spinner size="sm" /> : '💬'} Save Review
              </button>
              <button className="btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
