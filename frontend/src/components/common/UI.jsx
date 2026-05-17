// Status badge component
export const StatusBadge = ({ status }) => {
  const map = {
    DRAFT:     { cls: 'badge-draft',     label: 'Draft' },
    SUBMITTED: { cls: 'badge-submitted', label: 'Submitted' },
    APPROVED:  { cls: 'badge-approved',  label: 'Approved' },
    REJECTED:  { cls: 'badge-rejected',  label: 'Rejected' },
    LOCKED:    { cls: 'badge-locked',    label: 'Locked' },
  };
  const { cls, label } = map[status] || { cls: 'badge-draft', label: status };
  return <span className={cls}>{label}</span>;
};

// Progress bar with color logic
export const ProgressBar = ({ value = 0, className = '' }) => {
  const pct = Math.min(Math.max(value, 0), 100);
  const color = pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className={`progress-bar ${className}`}>
      <div className={`progress-fill ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
};

// Skeleton loader
export const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

export const SkeletonCard = () => (
  <div className="card p-5 space-y-3">
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-2/3" />
    <Skeleton className="h-8 w-1/3 mt-2" />
  </div>
);

// Empty state
export const EmptyState = ({ icon = '📭', title = 'Nothing here', description = '', action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center animate-in">
    <div className="text-5xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    {description && <p className="text-sm text-slate-400 max-w-sm mb-6">{description}</p>}
    {action}
  </div>
);

// Stat card
export const StatCard = ({ icon, label, value, sub, color = 'brand' }) => {
  const colors = {
    brand:   'from-brand-500/20 to-brand-600/10 border-brand-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20',
    amber:   'from-amber-500/20 to-amber-600/10 border-amber-500/20',
    red:     'from-red-500/20 to-red-600/10 border-red-500/20',
    purple:  'from-purple-500/20 to-purple-600/10 border-purple-500/20',
  };

  return (
    <div className={`card p-5 bg-gradient-to-br ${colors[color] || colors.brand}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{value ?? '—'}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
    </div>
  );
};

// Modal
export const Modal = ({ open, onClose, title, children, size = 'md' }) => {
  if (!open) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} card p-6 animate-in`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Loading spinner
export const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={`${sizes[size]} border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin`} />
  );
};

// UoM type badge
export const UomBadge = ({ type }) => {
  const map = {
    NUMERIC:     { label: 'Numeric',    cls: 'bg-blue-500/20 text-blue-300' },
    PERCENTAGE:  { label: 'Percentage', cls: 'bg-purple-500/20 text-purple-300' },
    TIMELINE:    { label: 'Timeline',   cls: 'bg-cyan-500/20 text-cyan-300' },
    ZERO_BASED:  { label: 'Zero-based', cls: 'bg-rose-500/20 text-rose-300' },
  };
  const { label, cls } = map[type] || { label: type, cls: 'bg-slate-700 text-slate-300' };
  return <span className={`badge ${cls}`}>{label}</span>;
};
