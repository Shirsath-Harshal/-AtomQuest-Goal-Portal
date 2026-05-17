const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get the currently active cycle for a given phase
 */
const getActiveCycle = async (phase = null) => {
  const where = { isActive: true };
  if (phase) where.phase = phase;

  return prisma.cycle.findFirst({ where });
};

/**
 * Check if a specific operation is allowed in the current cycle window
 * Admins with override bypass all restrictions
 */
const isWindowOpen = async (phase, isAdmin = false) => {
  const cycle = await getActiveCycle(phase);
  if (!cycle) return false;

  if (isAdmin && cycle.adminOverride) return true;

  const now = new Date();
  return now >= new Date(cycle.startDate) && now <= new Date(cycle.endDate);
};

/**
 * Map quarter string to cycle phase
 */
const quarterToPhase = (quarter) => {
  const map = { Q1: 'Q1', Q2: 'Q2', Q3: 'Q3', Q4: 'Q4' };
  return map[quarter] || null;
};

module.exports = { getActiveCycle, isWindowOpen, quarterToPhase };
