import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { Modal, EmptyState, Spinner } from '../../components/common/UI';
import { adminAPI } from '../../api/axios';
import toast from 'react-hot-toast';

const PHASES = ['GOAL_SETTING', 'Q1', 'Q2', 'Q3', 'Q4'];

export default function Cycles() {
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', year: new Date().getFullYear(), phase: 'GOAL_SETTING', startDate: '', endDate: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getCycles();
      setCycles(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load cycles');
      setCycles([]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminAPI.createCycle(form);
      toast.success('Cycle created!');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (cycle) => {
    try {
      await adminAPI.updateCycle(cycle.id, { isActive: !cycle.isActive });
      toast.success(`Cycle ${cycle.isActive ? 'deactivated' : 'activated'}!`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update cycle'); }
  };

  const toggleOverride = async (cycle) => {
    try {
      await adminAPI.updateCycle(cycle.id, { adminOverride: !cycle.adminOverride });
      toast.success(`Admin override ${cycle.adminOverride ? 'removed' : 'enabled'}!`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update override'); }
  };

  const phaseLabels = { GOAL_SETTING: '🎯 Goal Setting', Q1: '📅 Q1 Check-in', Q2: '📅 Q2 Check-in', Q3: '📅 Q3 Check-in', Q4: '📅 Q4 Annual' };

  return (
    <Layout title="Cycle Management" subtitle="Configure goal-setting and check-in windows">
      <div className="flex justify-end mb-6">
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ New Cycle</button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="card p-4 skeleton h-20" />)}</div>
      ) : cycles.length === 0 ? (
        <EmptyState icon="🔄" title="No cycles configured" action={<button className="btn-primary" onClick={() => setShowForm(true)}>Create First Cycle</button>} />
      ) : (
        <div className="space-y-3">
          {cycles.map(c => (
            <div key={c.id} className={`card p-5 flex items-center gap-5 ${c.isActive ? 'border-brand-500/40 bg-brand-500/5' : ''}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm font-semibold text-white">{c.name}</span>
                  {c.isActive && <span className="badge badge-approved">Active</span>}
                  {c.adminOverride && <span className="badge bg-orange-500/20 text-orange-300 border border-orange-500/30">Admin Override</span>}
                </div>
                <div className="flex gap-4 text-xs text-slate-400">
                  <span>{phaseLabels[c.phase] || c.phase}</span>
                  <span>📅 {new Date(c.startDate).toLocaleDateString()} – {new Date(c.endDate).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => toggleOverride(c)} className={`btn-sm ${c.adminOverride ? 'btn-danger' : 'btn-ghost'} text-xs`} title="Admin Override allows updates outside the window">
                  {c.adminOverride ? '🔓 Override ON' : '🔒 Override'}
                </button>
                <button onClick={() => toggleActive(c)} className={`btn-sm ${c.isActive ? 'btn-secondary' : 'btn-success'} text-xs`}>
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Create Cycle">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Cycle Name *</label>
            <input className="input" placeholder="FY2026 Q1 Check-in" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Year *</label>
              <input type="number" className="input" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Phase *</label>
              <select className="input" value={form.phase} onChange={e => setForm(p => ({ ...p, phase: e.target.value }))}>
                {PHASES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date *</label>
              <input type="date" className="input" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} required />
            </div>
            <div>
              <label className="label">End Date *</label>
              <input type="date" className="input" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} required />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : null} Create Cycle
            </button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
