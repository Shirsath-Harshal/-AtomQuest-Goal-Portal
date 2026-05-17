import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import GoalCard from '../../components/goals/GoalCard';
import GoalForm from '../../components/goals/GoalForm';
import { Modal, EmptyState, SkeletonCard, Spinner } from '../../components/common/UI';
import { goalsAPI, adminAPI } from '../../api/axios';
import toast from 'react-hot-toast';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCycle, setActiveCycle] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editGoal, setEditGoal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [goalsRes, cyclesRes] = await Promise.all([goalsAPI.getMyGoals(), adminAPI.getCycles()]);
      setGoals(goalsRes.data.data || []);
      const active = (cyclesRes.data.data || []).find(c => c.isActive);
      setActiveCycle(active);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this draft goal?')) return;
    try {
      await goalsAPI.deleteGoal(id);
      toast.success('Goal deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleSubmitAll = async () => {
    if (!activeCycle) return toast.error('No active cycle');
    if (!confirm('Submit all draft goals for manager approval?')) return;
    setSubmitting(true);
    try {
      await goalsAPI.submitGoals({ cycleId: activeCycle.id });
      toast.success('Goals submitted for approval!');
      load();
    } catch (err) {
      const msg = err.response?.data?.message || 'Submission failed';
      const errs = err.response?.data?.errors;
      if (errs?.length) errs.forEach(e => toast.error(e));
      else toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const draftGoals = goals.filter(g => ['DRAFT', 'REJECTED'].includes(g.status));
  const totalWeightage = goals.reduce((s, g) => s + parseInt(g.weightage || 0), 0);
  const canAdd = goals.length < 8 && activeCycle;

  return (
    <Layout title="My Goals" subtitle={`${goals.length}/8 goals · ${totalWeightage}% total weightage`}>
      {/* Header actions */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1">
          {totalWeightage !== 100 && goals.length > 0 && (
            <div className="inline-flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
              ⚠️ Weightage: <span className="font-bold">{totalWeightage}%</span> / 100%
            </div>
          )}
          {totalWeightage === 100 && (
            <div className="inline-flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5">
              ✅ Weightage balanced: 100%
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {canAdd && (
            <button id="add-goal-btn" className="btn-primary btn-sm" onClick={() => { setEditGoal(null); setShowForm(true); }}>
              + New Goal
            </button>
          )}
          {draftGoals.length > 0 && totalWeightage === 100 && (
            <button className="btn-success btn-sm" onClick={handleSubmitAll} disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : '📤'} Submit for Approval
            </button>
          )}
        </div>
      </div>

      {/* Goals grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No goals for this cycle"
          description="Create up to 8 goals with a total weightage of exactly 100%."
          action={activeCycle ? <button className="btn-primary" onClick={() => setShowForm(true)}>Create Your First Goal</button> : <p className="text-xs text-slate-500">No active goal-setting cycle. Contact admin.</p>}
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              actions={
                ['DRAFT', 'REJECTED'].includes(goal.status) && !goal.isLocked ? <>
                  <button
                    className="btn-ghost btn-sm flex-1 text-xs"
                    onClick={() => { setEditGoal(goal); setShowForm(true); }}
                  >✏️ Edit</button>
                  <button
                    className="btn-danger btn-sm flex-1 text-xs"
                    onClick={() => handleDelete(goal.id)}
                  >🗑️ Delete</button>
                </> : goal.status === 'SUBMITTED' ? (
                  <span className="text-xs text-slate-500 italic">Awaiting manager review...</span>
                ) : goal.isLocked ? (
                  <span className="text-xs text-brand-400 italic">🔒 Locked by manager</span>
                ) : null
              }
            />
          ))}
        </div>
      )}

      {/* Goal Form Modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editGoal ? 'Edit Goal' : 'Create New Goal'}
        size="lg"
      >
        <GoalForm
          existingGoal={editGoal}
          cycleId={activeCycle?.id}
          onSuccess={() => { setShowForm(false); load(); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </Layout>
  );
}
