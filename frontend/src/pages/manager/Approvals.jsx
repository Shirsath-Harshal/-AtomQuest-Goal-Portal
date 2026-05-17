import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { Modal, StatusBadge, EmptyState, SkeletonCard, Spinner, UomBadge } from '../../components/common/UI';
import { goalsAPI } from '../../api/axios';
import toast from 'react-hot-toast';

export default function Approvals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ editedTarget: '', editedWeightage: '', comment: '' });
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState('SUBMITTED');

  const load = async () => {
    setLoading(true);
    try {
      const res = await goalsAPI.getTeamGoals({ status: filter || undefined });
      setGoals(res.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const openReview = (goal) => {
    setSelected(goal);
    setForm({ editedTarget: goal.target, editedWeightage: goal.weightage, comment: '' });
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await goalsAPI.approveGoal(selected.id, {
        editedTarget: form.editedTarget,
        editedWeightage: form.editedWeightage,
        comment: form.comment,
      });
      toast.success('Goal approved & locked!');
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!form.comment.trim()) return toast.error('Please provide a reason for return.');
    setProcessing(true);
    try {
      await goalsAPI.rejectGoal(selected.id, { comment: form.comment });
      toast.success('Goal returned for rework.');
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Layout title="Goal Approvals" subtitle="Review and approve team goal submissions">
      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {['SUBMITTED', 'APPROVED', 'REJECTED', ''].map((s, i) => {
          const labels = ['Pending', 'Approved', 'Rejected', 'All'];
          return (
            <button key={i} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
              {labels[i]}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : goals.length === 0 ? (
        <EmptyState icon="🎉" title="No goals to show" description="No goals in this status." />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="table-header">Employee</th>
                <th className="table-header">Goal</th>
                <th className="table-header">Thrust Area</th>
                <th className="table-header">UoM</th>
                <th className="table-header">Target</th>
                <th className="table-header">Wt%</th>
                <th className="table-header">Status</th>
                <th className="table-header">Action</th>
              </tr>
            </thead>
            <tbody>
              {goals.map(g => (
                <tr key={g.id} className="table-row">
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-white">{g.employee?.name}</p>
                      <p className="text-xs text-slate-500">{g.employee?.employeeId}</p>
                    </div>
                  </td>
                  <td className="table-cell max-w-xs">
                    <p className="truncate text-white">{g.title}</p>
                    {g.description && <p className="text-xs text-slate-500 truncate mt-0.5">{g.description}</p>}
                  </td>
                  <td className="table-cell text-slate-400">{g.thrustArea}</td>
                  <td className="table-cell"><UomBadge type={g.uomType} /></td>
                  <td className="table-cell font-mono text-white">{parseFloat(g.target)}</td>
                  <td className="table-cell font-bold text-brand-400">{g.weightage}%</td>
                  <td className="table-cell"><StatusBadge status={g.isLocked ? 'LOCKED' : g.status} /></td>
                  <td className="table-cell">
                    {g.status === 'SUBMITTED' ? (
                      <button className="btn-primary btn-sm" onClick={() => openReview(g)}>Review</button>
                    ) : (
                      <button className="btn-ghost btn-sm" onClick={() => openReview(g)}>View</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Review Goal" size="lg">
        {selected && (
          <div className="space-y-5">
            {/* Goal details */}
            <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-white">{selected.title}</h3>
              <p className="text-xs text-slate-400">{selected.description}</p>
              <div className="flex gap-3 text-xs text-slate-400">
                <span>Thrust: <strong className="text-white">{selected.thrustArea}</strong></span>
                <span>UoM: <strong className="text-white">{selected.uomType}</strong></span>
                <span>Employee: <strong className="text-white">{selected.employee?.name}</strong></span>
              </div>
            </div>

            {/* Editable fields */}
            {selected.status === 'SUBMITTED' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Target (editable)</label>
                  <input type="number" className="input" value={form.editedTarget}
                    onChange={e => setForm(p => ({ ...p, editedTarget: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Weightage % (editable)</label>
                  <input type="number" className="input" value={form.editedWeightage} min={10} max={100}
                    onChange={e => setForm(p => ({ ...p, editedWeightage: e.target.value }))} />
                </div>
              </div>
            )}

            <div>
              <label className="label">Comment {selected.status === 'SUBMITTED' ? '(optional)' : ''}</label>
              <textarea className="input h-20 resize-none" placeholder="Add feedback or reason for return..."
                value={form.comment} onChange={e => setForm(p => ({ ...p, comment: e.target.value }))} />
            </div>

            {selected.status === 'SUBMITTED' && (
              <div className="flex gap-3">
                <button className="btn-success flex-1" onClick={handleApprove} disabled={processing}>
                  {processing ? <Spinner size="sm" /> : '✅'} Approve & Lock
                </button>
                <button className="btn-danger flex-1" onClick={handleReject} disabled={processing}>
                  {processing ? <Spinner size="sm" /> : '↩️'} Return for Rework
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
