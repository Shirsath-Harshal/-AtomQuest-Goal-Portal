import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { EmptyState, Spinner, ProgressBar, StatCard } from '../../components/common/UI';
import { reportsAPI } from '../../api/axios';

export default function Reports() {
  const [achievements, setAchievements] = useState([]);
  const [completion, setCompletion] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [tab, setTab] = useState('achievements');

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, cRes, anRes] = await Promise.all([
          reportsAPI.getAchievementReport(),
          reportsAPI.getCompletionDashboard(),
          reportsAPI.getAnalytics(),
        ]);
        setAchievements(aRes.data.data || []);
        setCompletion(cRes.data.data || []);
        setAnalytics(anRes.data.data || null);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await reportsAPI.exportCsv();
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'achievement_report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
    setExporting(false);
  };

  const TABS = [
    { id: 'achievements', label: '📊 Achievements' },
    { id: 'completion', label: '✅ Completion' },
    { id: 'analytics', label: '📈 Analytics' },
  ];

  return (
    <Layout title="Reports & Analytics" subtitle="Organization-wide goal insights">
      {/* Tab bar */}
      <div className="flex items-center gap-2 mb-6">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.id ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
        <button className="btn-secondary btn-sm ml-auto" onClick={handleExport} disabled={exporting}>
          {exporting ? <Spinner size="sm" /> : '⬇️'} Export CSV
        </button>
      </div>

      {/* Achievements Tab */}
      {tab === 'achievements' && (
        loading ? <div className="space-y-4">{Array(3).fill(0).map((_, i) => <div key={i} className="card p-5 skeleton h-40" />)}</div>
        : achievements.length === 0 ? <EmptyState icon="📊" title="No achievement data" description="Approve goals to see achievement reports." />
        : (
          <div className="space-y-4">
            {achievements.map(({ employee, goals, overallScore }) => (
              <div key={employee.id} className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center font-bold text-brand-300">
                      {employee.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{employee.name}</p>
                      <p className="text-xs text-slate-400">{employee.employeeId} · {employee.department?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-brand-400">{overallScore.toFixed(1)}%</p>
                    <p className="text-xs text-slate-400">Weighted Score</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {goals.map(g => (
                    <div key={g.id} className="flex items-center gap-4">
                      <p className="text-xs text-slate-400 w-56 truncate">{g.title}</p>
                      <div className="flex-1 flex items-center gap-2">
                        <ProgressBar value={g.progressScore} className="flex-1" />
                        <span className="text-xs font-medium text-white w-10 text-right">{g.progressScore.toFixed(0)}%</span>
                      </div>
                      <span className="text-xs text-slate-500 w-12 text-right">{g.weightage}% wt</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Completion Tab */}
      {tab === 'completion' && (
        loading ? <div className="skeleton h-40 card" />
        : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {completion.map(q => (
              <div key={q.quarter} className="card p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{q.quarter} Check-in</p>
                    <p className="text-xs text-slate-400 mt-0.5">{q.completed}/{q.total} completed</p>
                  </div>
                  <span className="text-2xl font-black text-brand-400">{q.rate}%</span>
                </div>
                <ProgressBar value={q.rate} />
                <div className="flex justify-between mt-2 text-xs text-slate-500">
                  <span>✅ {q.completed}</span>
                  <span>⏳ {q.pending} pending</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Analytics Tab */}
      {tab === 'analytics' && (
        loading ? <div className="skeleton h-40 card" />
        : !analytics ? <EmptyState icon="📈" title="No analytics data" />
        : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* By Thrust Area */}
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-4">Goals by Thrust Area</h3>
              <div className="space-y-3">
                {analytics.byThrustArea.map(item => (
                  <div key={item.name} className="flex items-center gap-3">
                    <p className="text-xs text-slate-400 w-40 truncate">{item.name}</p>
                    <div className="flex-1">
                      <ProgressBar value={(item.count / Math.max(...analytics.byThrustArea.map(i => i.count))) * 100} />
                    </div>
                    <span className="text-sm font-bold text-white w-8 text-right">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* By UoM Type */}
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-4">Goals by UoM Type</h3>
              <div className="grid grid-cols-2 gap-3">
                {analytics.byUomType.map(item => (
                  <div key={item.name} className="bg-slate-700/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-black text-brand-400">{item.count}</p>
                    <p className="text-xs text-slate-400 mt-1">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* QoQ Trend */}
            <div className="card p-5 lg:col-span-2">
              <h3 className="font-semibold text-white mb-4">Quarter-on-Quarter Progress Trend</h3>
              <div className="grid grid-cols-4 gap-4">
                {analytics.qoqTrend.map(item => (
                  <div key={item.quarter} className="text-center">
                    <p className="text-xs text-slate-500 mb-2">{item.quarter}</p>
                    <div className="relative h-24 flex items-end justify-center">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-700"
                        style={{ height: `${Math.max(item.avgProgress, 4)}%` }}
                      />
                    </div>
                    <p className="text-sm font-bold text-white mt-2">{item.avgProgress}%</p>
                    <p className="text-xs text-slate-500">avg progress</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )}
    </Layout>
  );
}
