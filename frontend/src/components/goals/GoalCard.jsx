import { StatusBadge, ProgressBar, UomBadge } from '../common/UI';

export default function GoalCard({ goal, actions }) {
  const progress = goal.progressScore ? parseFloat(goal.progressScore) : 0;
  const achievement = goal.currentAchievement;

  return (
    <div className="card-hover p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <StatusBadge status={goal.isLocked ? 'LOCKED' : goal.status} />
            <UomBadge type={goal.uomType} />
            {goal.isShared && (
              <span className="badge bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Shared</span>
            )}
          </div>
          <h3 className="font-semibold text-white text-sm leading-snug truncate" title={goal.title}>
            {goal.title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{goal.thrustArea}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-brand-400">{goal.weightage}%</p>
          <p className="text-xs text-slate-500">weightage</p>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-slate-400">Progress</span>
          <span className="text-xs font-semibold text-white">
            {achievement !== null && achievement !== undefined
              ? `${achievement} / ${goal.target}`
              : `Target: ${goal.target}`}
          </span>
        </div>
        <ProgressBar value={progress} />
        <div className="flex justify-between mt-1">
          <span className="text-xs text-slate-500">0%</span>
          <span className="text-xs font-medium text-white">{progress.toFixed(1)}%</span>
        </div>
      </div>

      {/* Description */}
      {goal.description && (
        <p className="text-xs text-slate-400 line-clamp-2">{goal.description}</p>
      )}

      {/* Actions */}
      {actions && (
        <div className="flex gap-2 pt-1 border-t border-slate-700/50">
          {actions}
        </div>
      )}
    </div>
  );
}
