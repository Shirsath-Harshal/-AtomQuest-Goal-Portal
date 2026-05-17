import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { EmptyState, Modal, Spinner, ProgressBar } from '../../components/common/UI';
import { checkinsAPI, goalsAPI } from '../../api/axios';
import toast from 'react-hot-toast';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const STATUS_OPTIONS = ['NOT_STARTED', 'ON_TRACK', 'COMPLETED'];

export default function CheckIns() {
  const [checkins, setCheckins] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ goalId: '', quarter: 'Q1', actualAchievement: '', status: 'ON_TRACK', employeeComment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedQuarter, setSelectedQuarter] = useState('Q1');

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, gRes] = await Promise.all([checkinsAPI.getMyCheckins(), goalsAPI.getMyGoals()]);
      setCheckins(cRes.data.data || []);
      setGoals((gRes.data.data || []).filter(g => g.status === 'APPROVED'));
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await checkinsAPI.submitCheckin(form);
      toast.success('Check-in submitted!');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit check-in');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCheckins = checkins.filter(c => c.quarter === selectedQuarter);

  return (
    <Layout title="Quarterly Check-ins" subtitle="Log your quarterly achievements">
      {/* Quarter tabs */}
      <div className="flex gap-2 mb-6">
        {QUARTERS.map(q => (
          <button
            key={q}
            onClick={() => setSelectedQuarter(q)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              selectedQuarter === q
                ? 'bg-brand-600 text-white shadow-glow'
                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {q}
          </button>
        ))}
        <button
          className="btn-primary btn-sm ml-auto"
          onClick={() => setShowForm(true)}
          disabled={goals.length === 0}
        >
          + Log Check-in
        </button>
      </div>

      {/* Check-ins for selected quarter */}
      {loading ? (
        <div className="space-y-3">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="card p-4 skeleton h-24" />
          ))}
        </div>
      ) : filteredCheckins.length === 0 ? (
        <EmptyState
          icon="📋"
          title={`No check-ins for ${selectedQuarter}`}
          description="Check-in windows open quarterly. Submit your actual achievements when the window is active."
          action={goals.length > 0 ? <button className="btn-primary" onClick={() => setShowForm(true)}>Log {selectedQuarter} Check-in</button> : null}
        />
      ) : (
        <div className="space-y-4">
          {filteredCheckins.map(c => (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-white">{c.goal?.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Target: {parseFloat(c.goal?.target)} {c.goal?.uomType}</p>
                </div>
                <span className={`badge ${c.status === 'COMPLETED' ? 'badge-approved' : c.status === 'ON_TRACK' ? 'badge-submitted' : 'badge-draft'}`}>
                  {c.status?.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="bg-slate-700/30 rounded-lg p-3 text-center">
                  <p className="text-xs text-slate-500">Target</p>
                  <p className="text-lg font-bold text-white">{parseFloat(c.goal?.target)}</p>
                </div>
                <div className="bg-brand-500/10 rounded-lg p-3 text-center border border-brand-500/20">
                  <p className="text-xs text-slate-500">Achievement</p>
                  <p className="text-lg font-bold text-brand-400">{parseFloat(c.actualAchievement)}</p>
                </div>
                <div className="bg-emerald-500/10 rounded-lg p-3 text-center border border-emerald-500/20">
                  <p className="text-xs text-slate-500">Score</p>
                  <p className="text-lg font-bold text-emerald-400">{parseFloat(c.progressScore || 0).toFixed(1)}%</p>
                </div>
              </div>

              <ProgressBar value={parseFloat(c.progressScore || 0)} />

              {c.employeeComment && (
                <div className="mt-3 text-xs text-slate-400 bg-slate-700/30 rounded-lg p-2">
                  <span className="font-medium text-slate-300">Your note: </span>{c.employeeComment}
                </div>
              )}
              {c.managerComment && (
                <div className="mt-2 text-xs text-amber-400 bg-amber-500/5 rounded-lg p-2 border border-amber-500/20">
                  <span className="font-medium">Manager: </span>{c.managerComment}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Check-in Form Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={`Log ${form.quarter} Check-in`} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Goal *</label>
            <select className="input" value={form.goalId} onChange={e => setForm(p => ({ ...p, goalId: e.target.value }))} required>
              <option value="">Select a goal...</option>
              {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quarter *</label>
              <select className="input" value={form.quarter} onChange={e => setForm(p => ({ ...p, quarter: e.target.value }))}>
                {QUARTERS.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status *</label>
              <select className="input" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Actual Achievement *</label>
            <input
              type="number"
              className="input"
              placeholder="Enter your actual achievement value"
              value={form.actualAchievement}
              onChange={e => setForm(p => ({ ...p, actualAchievement: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">Comments</label>
            <textarea className="input h-20 resize-none" placeholder="Add your comments..." value={form.employeeComment} onChange={e => setForm(p => ({ ...p, employeeComment: e.target.value }))} />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : '✅'} Submit Check-in
            </button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
