const { PrismaClient } = require('@prisma/client');
const { calculateProgressScore } = require('../services/progress.service');
const { logAudit } = require('../services/audit.service');
const { isWindowOpen, quarterToPhase } = require('../services/cycle.service');

const prisma = new PrismaClient();

// ──── EMPLOYEE: Get my check-ins ────────────────────────────────────────────
const getMyCheckins = async (req, res, next) => {
  try {
    const { cycleId, quarter } = req.query;
    const where = { userId: req.user.id };
    if (cycleId) where.cycleId = parseInt(cycleId);
    if (quarter) where.quarter = quarter;

    const checkins = await prisma.quarterlyCheckin.findMany({
      where,
      include: { goal: { select: { id: true, title: true, target: true, uomType: true, uomDirection: true, weightage: true } }, cycle: true },
      orderBy: [{ cycleId: 'desc' }, { quarter: 'asc' }],
    });

    res.json({ success: true, data: checkins });
  } catch (err) {
    next(err);
  }
};

// ──── EMPLOYEE: Submit check-in ─────────────────────────────────────────────
const submitCheckin = async (req, res, next) => {
  try {
    const { goalId, quarter, actualAchievement, status, employeeComment } = req.body;

    // Validate quarter window
    const phase = quarterToPhase(quarter);
    const windowOpen = await isWindowOpen(phase, req.user.role === 'ADMIN');
    if (!windowOpen) {
      return res.status(400).json({
        success: false,
        message: `The ${quarter} check-in window is not currently open.`,
      });
    }

    // Get the goal
    const goal = await prisma.goal.findFirst({
      where: { id: parseInt(goalId), employeeId: req.user.id, status: 'APPROVED' },
    });
    if (!goal) return res.status(404).json({ success: false, message: 'Approved goal not found.' });

    // Get active cycle for this quarter
    const cycle = await prisma.cycle.findFirst({ where: { phase, isActive: true } });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle for this quarter.' });

    // Compute progress score
    const progressScore = calculateProgressScore({
      uomDirection: goal.uomDirection,
      target: parseFloat(goal.target),
      achievement: parseFloat(actualAchievement),
      timelineDeadline: goal.timelineDeadline,
    });

    // Upsert check-in (one per goal/quarter/cycle)
    const checkin = await prisma.quarterlyCheckin.upsert({
      where: { goalId_quarter_cycleId: { goalId: parseInt(goalId), quarter, cycleId: cycle.id } },
      update: {
        actualAchievement: parseFloat(actualAchievement),
        progressScore,
        status: status || 'ON_TRACK',
        employeeComment: employeeComment?.trim(),
        submittedAt: new Date(),
      },
      create: {
        goalId: parseInt(goalId),
        userId: req.user.id,
        cycleId: cycle.id,
        quarter,
        actualAchievement: parseFloat(actualAchievement),
        progressScore,
        status: status || 'ON_TRACK',
        employeeComment: employeeComment?.trim(),
        submittedAt: new Date(),
      },
    });

    // Update goal's currentAchievement and progressScore
    await prisma.goal.update({
      where: { id: parseInt(goalId) },
      data: { currentAchievement: parseFloat(actualAchievement), progressScore },
    });

    // Sync to shared goal assignments if this is a shared goal (primary owner)
    if (goal.isShared) {
      const sharedGoal = await prisma.sharedGoal.findUnique({
        where: { goalId: goal.id },
        include: { assignments: true },
      });
      if (sharedGoal && sharedGoal.ownerId === req.user.id) {
        await prisma.goalAssignment.updateMany({
          where: { sharedGoalId: sharedGoal.id },
          data: { actualAchievement: parseFloat(actualAchievement) },
        });
      }
    }

    await logAudit({ userId: req.user.id, goalId: parseInt(goalId), action: 'CHECKIN_SUBMITTED', newValue: checkin, req });

    res.status(201).json({ success: true, message: 'Check-in submitted.', data: checkin });
  } catch (err) {
    next(err);
  }
};

// ──── MANAGER: Review check-in ──────────────────────────────────────────────
const reviewCheckin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { managerComment } = req.body;

    const checkin = await prisma.quarterlyCheckin.findUnique({
      where: { id: parseInt(id) },
      include: { goal: { include: { employee: true } } },
    });
    if (!checkin) return res.status(404).json({ success: false, message: 'Check-in not found.' });

    if (checkin.goal.employee.managerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to review this check-in.' });
    }

    const updated = await prisma.quarterlyCheckin.update({
      where: { id: parseInt(id) },
      data: { managerComment: managerComment?.trim(), managerReviewedAt: new Date() },
    });

    await logAudit({ userId: req.user.id, action: 'CHECKIN_REVIEWED', newValue: updated, req });

    res.json({ success: true, message: 'Check-in reviewed.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── MANAGER: Get team check-ins ───────────────────────────────────────────
const getTeamCheckins = async (req, res, next) => {
  try {
    const { quarter, cycleId } = req.query;

    const subordinates = await prisma.user.findMany({ where: { managerId: req.user.id }, select: { id: true } });
    const subIds = subordinates.map((s) => s.id);

    const where = { userId: { in: subIds } };
    if (quarter) where.quarter = quarter;
    if (cycleId) where.cycleId = parseInt(cycleId);

    const checkins = await prisma.quarterlyCheckin.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, employeeId: true } },
        goal: { select: { id: true, title: true, target: true, weightage: true } },
      },
      orderBy: [{ userId: 'asc' }, { quarter: 'asc' }],
    });

    res.json({ success: true, data: checkins });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyCheckins, submitCheckin, reviewCheckin, getTeamCheckins };
