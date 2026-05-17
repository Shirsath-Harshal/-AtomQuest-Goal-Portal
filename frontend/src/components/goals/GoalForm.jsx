import { useState } from 'react';
import toast from 'react-hot-toast';
import { goalsAPI } from '../../api/axios';
import { Spinner } from '../common/UI';

const THRUST_AREAS = [
  'Product Delivery', 'Quality', 'Customer Success', 'Innovation',
  'Process Improvement', 'People Development', 'Compliance', 'Revenue Growth',
];

const UOM_TYPES = [
  { value: 'NUMERIC', label: 'Numeric', desc: 'A countable number (e.g., 10 features)' },
  { value: 'PERCENTAGE', label: 'Percentage', desc: 'A percentage value (e.g., 90%)' },
  { value: 'TIMELINE', label: 'Timeline', desc: 'Completion by a specific date' },
  { value: 'ZERO_BASED', label: 'Zero-based', desc: 'Zero incidents/defects target' },
];

const UOM_DIRECTIONS = [
  { value: 'MIN', label: 'Higher is Better (MIN)' },
  { value: 'MAX', label: 'Lower is Better (MAX)' },
  { value: 'TIMELINE', label: 'Timeline-based' },
  { value: 'ZERO', label: 'Zero-based' },
];

export default function GoalForm({ onSuccess, onCancel, cycleId, existingGoal }) {
  const [form, setForm] = useState({
    title: existingGoal?.title || '',
    description: existingGoal?.description || '',
    thrustArea: existingGoal?.thrustArea || '',
    uomType: existingGoal?.uomType || 'NUMERIC',
    uomDirection: existingGoal?.uomDirection || 'MIN',
    target: existingGoal?.target || '',
    weightage: existingGoal?.weightage || '',
    timelineDeadline: existingGoal?.timelineDeadline ? existingGoal.timelineDeadline.slice(0, 10) : '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.thrustArea) errs.thrustArea = 'Thrust area is required';
    if (!form.uomType) errs.uomType = 'UoM type is required';
    if (!form.target || isNaN(form.target)) errs.target = 'Valid target is required';
    const w = parseInt(form.weightage);
    if (isNaN(w) || w < 10 || w > 100) errs.weightage = 'Weightage must be 10–100';
    if (form.uomType === 'TIMELINE' && !form.timelineDeadline) errs.timelineDeadline = 'Deadline is required for timeline goals';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (existingGoal) {
        await goalsAPI.updateGoal(existingGoal.id, form);
        toast.success('Goal updated successfully!');
      } else {
        await goalsAPI.createGoal({ ...form, cycleId });
        toast.success('Goal created successfully!');
      }
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Title */}
      <div>
        <label className="label">Goal Title *</label>
        <input
          className={`input ${errors.title ? 'input-error' : ''}`}
          placeholder="e.g., Achieve 90% customer satisfaction score"
          value={form.title}
          onChange={e => set('title', e.target.value)}
        />
        {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label">Description</label>
        <textarea
          className="input h-20 resize-none"
          placeholder="Describe the goal and how success will be measured..."
          value={form.description}
          onChange={e => set('description', e.target.value)}
        />
      </div>

      {/* Thrust Area */}
      <div>
        <label className="label">Thrust Area *</label>
        <select
          className={`input ${errors.thrustArea ? 'input-error' : ''}`}
          value={form.thrustArea}
          onChange={e => set('thrustArea', e.target.value)}
        >
          <option value="">Select thrust area...</option>
          {THRUST_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {errors.thrustArea && <p className="text-xs text-red-400 mt-1">{errors.thrustArea}</p>}
      </div>

      {/* UoM Type + Direction */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">UoM Type *</label>
          <select
            className={`input ${errors.uomType ? 'input-error' : ''}`}
            value={form.uomType}
            onChange={e => set('uomType', e.target.value)}
          >
            {UOM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Direction</label>
          <select
            className="input"
            value={form.uomDirection}
            onChange={e => set('uomDirection', e.target.value)}
          >
            {UOM_DIRECTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
      </div>

      {/* UoM hint */}
      <div className="bg-brand-500/5 border border-brand-500/20 rounded-xl p-3 text-xs text-slate-400">
        {UOM_TYPES.find(t => t.value === form.uomType)?.desc}
      </div>

      {/* Target + Weightage */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Target *</label>
          <input
            type="number"
            className={`input ${errors.target ? 'input-error' : ''}`}
            placeholder={form.uomType === 'ZERO_BASED' ? '0' : '100'}
            value={form.target}
            onChange={e => set('target', e.target.value)}
          />
          {errors.target && <p className="text-xs text-red-400 mt-1">{errors.target}</p>}
        </div>
        <div>
          <label className="label">Weightage (%) *</label>
          <input
            type="number"
            className={`input ${errors.weightage ? 'input-error' : ''}`}
            placeholder="Min 10%"
            min={10}
            max={100}
            value={form.weightage}
            onChange={e => set('weightage', e.target.value)}
          />
          {errors.weightage && <p className="text-xs text-red-400 mt-1">{errors.weightage}</p>}
        </div>
      </div>

      {/* Timeline deadline */}
      {form.uomType === 'TIMELINE' && (
        <div>
          <label className="label">Target Deadline *</label>
          <input
            type="date"
            className={`input ${errors.timelineDeadline ? 'input-error' : ''}`}
            value={form.timelineDeadline}
            onChange={e => set('timelineDeadline', e.target.value)}
          />
          {errors.timelineDeadline && <p className="text-xs text-red-400 mt-1">{errors.timelineDeadline}</p>}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? <Spinner size="sm" /> : null}
          {existingGoal ? 'Update Goal' : 'Create Goal'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
