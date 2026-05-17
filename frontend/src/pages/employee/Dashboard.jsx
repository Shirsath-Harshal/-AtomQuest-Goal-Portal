import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { StatCard, SkeletonCard, ProgressBar, EmptyState, StatusBadge } from '../../components/common/UI';
import { goalsAPI, checkinsAPI, adminAPI } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [cycle, setCycle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [goalsRes, checkinsRes, cyclesRes] = await Promise.all([
          goalsAPI.getMyGoals(),
          checkinsAPI.getMyCheckins(),
          adminAPI.getCycles(),
        ]);
        setGoals(goalsRes.data.data || []);
        setCheckins(checkinsRes.data.data || []);
        const activeCycle = (cyclesRes.data.data || []).find(c => c.isActive);
        setCycle(activeCycle);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const totalWeightage = goals.reduce((s, g) => s + parseInt(g.weightage || 0), 0);
  const approvedGoals = goals.filter(g => g.status === 'APPROVED');
  const pendingGoals = goals.filter(g => ['DRAFT', 'SUBMITTED'].includes(g.status));
  const overallScore = approvedGoals.length
    ? approvedGoals.reduce((s, g) => s + (parseFloat(g.progressScore || 0) * parseInt(g.weightage || 0)), 0) / Math.max(approvedGoals.reduce((s, g) => s + parseInt(g.weightage || 0), 0), 1)
    : 0;

  return (
    <Layout title={`Hello, ${user?.name?.split(' ')[0]} 👋`} subtitle="Your goal progress overview">
      {/* Cycle banner */}
      {cycle && (
        <div className="mb-6 bg-brand-600/10 border border-brand-500/20 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center text-xl">🗓️</div>
          <div>
            <p className="text-sm font-semibold text-white">{cycle.name}</p>
            <p className="text-xs text-slate-400">
              Active: {new Date(cycle.startDate).toLocaleDateString()} – {new Date(cycle.endDate).toLocaleDateString()}
            </p>
          </div>
          <span className="ml-auto badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Active</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />) : <>
          <StatCard icon="🎯" label="Total Goals" value={goals.length} sub={`${8 - goals.length} slots remaining`} color="brand" />
          <StatCard icon="✅" label="Approved" value={approvedGoals.length} color="emerald" />
          <StatCard icon="⏳" label="Pending Review" value={pendingGoals.length} color="amber" />
          <StatCard icon="📊" label="Overall Score" value={`${overallScore.toFixed(1)}%`} sub={`Weightage: ${totalWeightage}/100%`} color="purple" />
        </>}
      </div>

      {/* Weightage alert */}
      {!loading && goals.length > 0 && totalWeightage !== 100 && (
        <div className="mb-5 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 text-sm text-amber-400 flex items-center gap-2">
          ⚠️ Total weightage is <strong>{totalWeightage}%</strong>. Must equal exactly <strong>100%</strong> before submission.
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Goals list */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">My Goals</h2>
            {goals.length < 8 && (
              <a href="/goals" className="btn-primary btn-sm">+ Add Goal</a>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : goals.length === 0 ? (
            <EmptyState icon="🎯" title="No goals yet" description="Start by creating your first goal for the current cycle." action={<a href="/goals" className="btn-primary">Create Your First Goal</a>} />
          ) : (
            <div className="space-y-3">
              {goals.map(goal => (
                <div key={goal.id} className="card p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={goal.isLocked ? 'LOCKED' : goal.status} />
                      <span className="text-xs text-slate-500">{goal.thrustArea}</span>
                    </div>
                    <p className="text-sm font-medium text-white truncate">{goal.title}</p>
                    <div className="mt-2">
                      <ProgressBar value={parseFloat(goal.progressScore || 0)} />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-brand-400">{goal.weightage}%</p>
                    <p className="text-xs text-slate-500">{parseFloat(goal.progressScore || 0).toFixed(0)}% done</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent check-ins */}
        <div>
          <h2 className="section-title mb-4">Recent Check-ins</h2>
          {loading ? (
            <div className="space-y-3">{Array(2).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : checkins.length === 0 ? (
            <EmptyState icon="✅" title="No check-ins yet" description="Check-ins open during quarterly windows." />
          ) : (
            <div className="space-y-3">
              {checkins.slice(0, 5).map(c => (
                <div key={c.id} className="card p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs font-semibold text-brand-400">{c.quarter}</span>
                    <span className={`badge ${c.status === 'COMPLETED' ? 'badge-approved' : c.status === 'ON_TRACK' ? 'badge-submitted' : 'badge-draft'}`}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 truncate">{c.goal?.title}</p>
                  <div className="flex justify-between mt-2 text-xs">
                    <span className="text-slate-500">Achievement</span>
                    <span className="text-white font-medium">{parseFloat(c.actualAchievement)} / {parseFloat(c.goal?.target)}</span>
                  </div>
                  <ProgressBar value={parseFloat(c.progressScore || 0)} className="mt-1.5" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
