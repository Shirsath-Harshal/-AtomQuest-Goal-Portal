import { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { Modal, EmptyState, SkeletonCard, Spinner, UomBadge } from '../../components/common/UI';
import { goalsAPI, adminAPI } from '../../api/axios';
import toast from 'react-hot-toast';

const THRUST_AREAS = [
  'Product Delivery','Quality','Customer Success','Innovation',
  'Process Improvement','People Development','Compliance','Revenue Growth',
];
const UOM_TYPES = ['NUMERIC','PERCENTAGE','TIMELINE','ZERO_BASED'];
const UOM_DIRECTIONS = [
  { value: 'MIN', label: 'Higher is Better (MIN)' },
  { value: 'MAX', label: 'Lower is Better (MAX)' },
  { value: 'TIMELINE', label: 'Timeline-based' },
  { value: 'ZERO', label: 'Zero-based' },
];

export default function SharedGoals() {
  const [sharedGoals, setSharedGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', thrustArea: '', uomType: 'NUMERIC',
    uomDirection: 'MIN', target: '', cycleId: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [usersRes, cyclesRes, goalsRes] = await Promise.all([
        adminAPI.getUsers({ role: 'EMPLOYEE' }),
        adminAPI.getCycles(),
        goalsAPI.getTeamGoals(),
      ]);
      setEmployees(usersRes.data.data || []);
      setCycles(cyclesRes.data.data || []);
      // Filter only shared goals
      setSharedGoals((goalsRes.data.data || []).filter(g => g.isShared));
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleEmployee = (id) => {
    setSelectedEmployees(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedEmployees.length === 0) return toast.error('Select at least one employee.');
    if (!form.cycleId) return toast.error('Select a cycle.');
    setSubmitting(true);
    try {
      await goalsAPI.createSharedGoal({
        ...form,
        target: parseFloat(form.target),
        cycleId: parseInt(form.cycleId),
        employeeIds: selectedEmployees,
      });
      toast.success('Shared goal created and assigned!');
      setShowForm(false);
      setSelectedEmployees([]);
      setForm({ title:'', description:'', thrustArea:'', uomType:'NUMERIC', uomDirection:'MIN', target:'', cycleId:'' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create shared goal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Shared Goals" subtitle="Assign departmental KPI goals to multiple employees">
      <div className="flex justify-end mb-6">
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Create Shared Goal</button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : sharedGoals.length === 0 ? (
        <EmptyState
          icon="🔗"
          title="No shared goals yet"
          description="Create a shared KPI goal and assign it to multiple employees. Employees can set their own weightage."
          action={<button className="btn-primary" onClick={() => setShowForm(true)}>Create First Shared Goal</button>}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {sharedGoals.map(g => (
            <div key={g.id} className="card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Shared KPI</span>
                    <UomBadge type={g.uomType} />
                  </div>
                  <h3 className="font-semibold text-white">{g.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{g.thrustArea}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-lg font-bold text-white">{parseFloat(g.target)}</p>
                  <p className="text-xs text-slate-500">target</p>
                </div>
              </div>
              {g.description && (
                <p className="text-xs text-slate-400 mb-3 line-clamp-2">{g.description}</p>
              )}
              {g.sharedGoal?.assignments?.length > 0 && (
                <div className="border-t border-slate-700/50 pt-3">
                  <p className="text-xs text-slate-500 mb-2">
                    Assigned to {g.sharedGoal.assignments.length} employee(s)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {g.sharedGoal.assignments.slice(0, 5).map(a => (
                      <span key={a.id} className="text-xs bg-slate-700/50 text-slate-300 rounded-lg px-2 py-0.5">
                        {a.employee?.name || `User #${a.employeeId}`}
                      </span>
                    ))}
                    {g.sharedGoal.assignments.length > 5 && (
                      <span className="text-xs text-slate-500">+{g.sharedGoal.assignments.length - 5} more</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Form Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Create Shared Goal" size="xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {/* Left column — goal details */}
            <div className="space-y-4">
              <div>
                <label className="label">Goal Title *</label>
                <input className="input" placeholder="e.g., Team NPS Score ≥ 70" value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input h-16 resize-none" placeholder="Describe this shared KPI..."
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label className="label">Thrust Area *</label>
                <select className="input" value={form.thrustArea}
                  onChange={e => setForm(p => ({ ...p, thrustArea: e.target.value }))} required>
                  <option value="">Select...</option>
                  {THRUST_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">UoM Type *</label>
                  <select className="input" value={form.uomType}
                    onChange={e => setForm(p => ({ ...p, uomType: e.target.value }))}>
                    {UOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Direction</label>
                  <select className="input" value={form.uomDirection}
                    onChange={e => setForm(p => ({ ...p, uomDirection: e.target.value }))}>
                    {UOM_DIRECTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Target *</label>
                  <input type="number" className="input" placeholder="100" value={form.target}
                    onChange={e => setForm(p => ({ ...p, target: e.target.value }))} required />
                </div>
                <div>
                  <label className="label">Cycle *</label>
                  <select className="input" value={form.cycleId}
                    onChange={e => setForm(p => ({ ...p, cycleId: e.target.value }))} required>
                    <option value="">Select cycle...</option>
                    {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Right column — employee selection */}
            <div>
              <label className="label">Assign to Employees *</label>
              <div className="bg-slate-900/60 border border-slate-600/50 rounded-xl p-3 h-72 overflow-y-auto space-y-1">
                {employees.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center mt-10">No employees found</p>
                ) : employees.map(emp => (
                  <label key={emp.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${selectedEmployees.includes(emp.id) ? 'bg-brand-600/20 border border-brand-500/30' : 'hover:bg-slate-700/30'}`}>
                    <input
                      type="checkbox"
                      className="accent-brand-500 w-4 h-4"
                      checked={selectedEmployees.includes(emp.id)}
                      onChange={() => toggleEmployee(emp.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{emp.name}</p>
                      <p className="text-xs text-slate-500 truncate">{emp.department?.name || 'No dept'}</p>
                    </div>
                  </label>
                ))}
              </div>
              {selectedEmployees.length > 0 && (
                <p className="text-xs text-brand-400 mt-2">
                  ✓ {selectedEmployees.length} employee(s) selected
                </p>
              )}
              <div className="mt-2 bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-3 text-xs text-slate-400">
                💡 Employees can only modify the <strong className="text-white">weightage</strong>. 
                Goal title and target are read-only for them.
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-slate-700/50">
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : '🔗'} Create & Assign Shared Goal
            </button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
