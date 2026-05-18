import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import { StatCard, SkeletonCard, StatusBadge, EmptyState, ProgressBar } from '../../components/common/UI';
import { goalsAPI, checkinsAPI, adminAPI } from '../../api/axios';

export default function ManagerDashboard() {
  const [teamGoals, setTeamGoals] = useState([]);
  const [teamCheckins, setTeamCheckins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [gRes, cRes] = await Promise.all([goalsAPI.getTeamGoals(), checkinsAPI.getTeamCheckins()]);
        setTeamGoals(gRes.data.data || []);
        setTeamCheckins(cRes.data.data || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const pending = teamGoals.filter(g => g.status === 'SUBMITTED').length;
  const approved = teamGoals.filter(g => g.status === 'APPROVED').length;
  const uniqueEmployees = [...new Set(teamGoals.map(g => g.employeeId))].length;
  const pendingReviews = teamCheckins.filter(c => !c.managerReviewedAt).length;

  return (
    <Layout title="Manager Dashboard" subtitle="Team goal overview and approvals">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />) : <>
          <StatCard icon="👥" label="Team Members" value={uniqueEmployees} color="brand" />
          <StatCard icon="📋" label="Pending Approvals" value={pending} sub="Awaiting your review" color="amber" />
          <StatCard icon="✅" label="Approved Goals" value={approved} color="emerald" />
          <StatCard icon="💬" label="Pending Reviews" value={pendingReviews} sub="Check-in comments" color="purple" />
        </>}
      </div>

      {/* Pending approvals */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title">🔔 Pending Approvals</h2>
          <Link to="/approvals" className="btn-primary btn-sm">View All</Link>
        </div>
        {loading ? <SkeletonCard /> : pending === 0 ? (
          <EmptyState icon="🎉" title="All caught up!" description="No goals waiting for your approval." />
        ) : (
          <div className="space-y-3">
            {teamGoals.filter(g => g.status === 'SUBMITTED').slice(0, 4).map(g => (
              <div key={g.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-300">{g.employee?.name}</span>
                    <StatusBadge status={g.status} />
                  </div>
                  <p className="text-sm text-white truncate">{g.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{g.thrustArea} · {g.weightage}% weightage</p>
                </div>
                <Link to="/approvals" className="btn-primary btn-sm flex-shrink-0">Review →</Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Team progress overview */}
      <div>
        <h2 className="section-title mb-4">📊 Team Progress</h2>
        {loading ? <SkeletonCard /> : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-800/50 border-b border-slate-700/50">
                <tr>
                  <th className="table-header">Employee</th>
                  <th className="table-header">Goals</th>
                  <th className="table-header">Approved</th>
                  <th className="table-header">Avg Progress</th>
                </tr>
              </thead>
              <tbody>
                {[...new Set(teamGoals.map(g => g.employeeId))].map(empId => {
                  const empGoals = teamGoals.filter(g => g.employeeId === empId);
                  const emp = empGoals[0]?.employee;
                  const approved = empGoals.filter(g => g.status === 'APPROVED').length;
                  const avgProgress = empGoals.length
                    ? empGoals.reduce((s, g) => s + parseFloat(g.progressScore || 0), 0) / empGoals.length
                    : 0;
                  return (
                    <tr key={empId} className="table-row">
                      <td className="table-cell font-medium text-white">{emp?.name}</td>
                      <td className="table-cell">{empGoals.length}</td>
                      <td className="table-cell">{approved}/{empGoals.length}</td>
                      <td className="table-cell w-48">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={avgProgress} className="flex-1" />
                          <span className="text-xs text-slate-400 w-10 text-right">{avgProgress.toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {teamGoals.length === 0 && <EmptyState icon="👥" title="No team data yet" description="Your team members haven't submitted goals." />}
          </div>
        )}
      </div>
    </Layout>
  );
}
