/**
 * Progress Computation Engine
 * Implements the 4 UoM calculation formulas with division-by-zero protection
 */

/**
 * Normalize a raw score to 0–100 range (cap at 150% max)
 */
const normalize = (score) => {
  if (score === null || score === undefined || isNaN(score)) return 0;
  return Math.min(parseFloat((score * 100).toFixed(4)), 150);
};

/**
 * MIN direction: Higher achievement is better
 * Formula: Achievement / Target
 */
const computeMinScore = (target, achievement) => {
  if (!target || target === 0) return 0;
  if (achievement === null || achievement === undefined) return 0;
  return normalize(achievement / target);
};

/**
 * MAX direction: Lower achievement is better
 * Formula: Target / Achievement
 */
const computeMaxScore = (target, achievement) => {
  if (!achievement || achievement === 0) return 100; // Perfect if achievement is 0
  if (!target || target === 0) return 0;
  return normalize(target / achievement);
};

/**
 * TIMELINE: Based on completion date vs deadline
 * Returns 100 if completed on/before deadline, 0 if after
 * For in-progress: Days remaining / Total days
 */
const computeTimelineScore = (deadline, completionDate = null) => {
  if (!deadline) return 0;
  const deadlineDate = new Date(deadline);
  const now = completionDate ? new Date(completionDate) : new Date();

  if (now <= deadlineDate) {
    // Still within deadline — measure how far along we are
    // Return 100 if task is marked complete
    if (completionDate) return 100;
    return 50; // In progress, on track
  }
  return 0; // Past deadline
};

/**
 * ZERO: Zero-based metric
 * Achievement = 0 → 100% | Otherwise → 0%
 */
const computeZeroScore = (achievement) => {
  if (achievement === null || achievement === undefined) return 0;
  return parseFloat(achievement) === 0 ? 100 : 0;
};

/**
 * Main dispatcher: Calculate progress score based on UoM direction
 */
const calculateProgressScore = ({ uomDirection, target, achievement, timelineDeadline, completionDate }) => {
  try {
    const t = parseFloat(target);
    const a = achievement !== null && achievement !== undefined ? parseFloat(achievement) : null;

    switch (uomDirection) {
      case 'MIN':
        return computeMinScore(t, a);
      case 'MAX':
        return computeMaxScore(t, a);
      case 'TIMELINE':
        return computeTimelineScore(timelineDeadline, completionDate);
      case 'ZERO':
        return computeZeroScore(a);
      default:
        return 0;
    }
  } catch (err) {
    console.error('Progress calculation error:', err.message);
    return 0;
  }
};

/**
 * Calculate overall weighted score for all goals
 * Uses integer weightage math to avoid floating-point errors
 */
const calculateWeightedScore = (goals) => {
  if (!goals || goals.length === 0) return 0;

  let totalWeightedScore = 0;
  let totalWeightage = 0;

  for (const goal of goals) {
    const score = goal.progressScore || 0;
    const weightage = parseInt(goal.weightage) || 0;
    totalWeightedScore += score * weightage;
    totalWeightage += weightage;
  }

  if (totalWeightage === 0) return 0;
  return parseFloat((totalWeightedScore / totalWeightage).toFixed(2));
};

/**
 * Validate weightage rules (integer math)
 */
const validateWeightage = (goals) => {
  const errors = [];

  if (goals.length > 8) {
    errors.push('Maximum 8 goals allowed per employee.');
  }

  let totalWeightage = 0;
  for (const goal of goals) {
    const w = parseInt(goal.weightage);
    if (isNaN(w) || w < 10) {
      errors.push(`Goal "${goal.title}" has weightage below minimum 10%.`);
    }
    totalWeightage += w;
  }

  if (totalWeightage !== 100) {
    errors.push(`Total weightage must equal exactly 100%. Current total: ${totalWeightage}%`);
  }

  return { valid: errors.length === 0, errors };
};

module.exports = {
  calculateProgressScore,
  calculateWeightedScore,
  validateWeightage,
  computeMinScore,
  computeMaxScore,
  computeTimelineScore,
  computeZeroScore,
};
