const { validateWeightage, calculateProgressScore } = require('../services/progress.service');
const { logAudit } = require('../services/audit.service');
const { getActiveCycle } = require('../services/cycle.service');
const prisma = require('../lib/prisma');

// ──── EMPLOYEE: Get my goals ────────────────────────────────────────────────
const getMyGoals = async (req, res, next) => {
  try {
    const { cycleId, status } = req.query;

    const where = { employeeId: req.user.id };
    if (cycleId) where.cycleId = parseInt(cycleId);
    if (status) where.status = status;

    const goals = await prisma.goal.findMany({
      where,
      include: {
        cycle: true,
        checkins: { orderBy: { quarter: 'asc' } },
        sharedGoal: { include: { assignments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: goals });
  } catch (err) {
    next(err);
  }
};

// ──── EMPLOYEE: Create goal ─────────────────────────────────────────────────
const createGoal = async (req, res, next) => {
  try {
    const { title, description, thrustArea, uomType, uomDirection, target, weightage, cycleId, timelineDeadline } = req.body;

    // Check active goal-setting cycle
    const cycle = await getActiveCycle('GOAL_SETTING');
    if (!cycle) {
      return res.status(400).json({ success: false, message: 'No active goal-setting cycle. Contact admin.' });
    }

    // Check max goals limit (8)
    const existingCount = await prisma.goal.count({
      where: { employeeId: req.user.id, cycleId: cycle.id, status: { not: 'REJECTED' } },
    });
    if (existingCount >= 8) {
      return res.status(400).json({ success: false, message: 'Maximum 8 goals per employee per cycle.' });
    }

    // Validate weightage integer (minimum 10)
    const wInt = parseInt(weightage);
    if (isNaN(wInt) || wInt < 10) {
      return res.status(400).json({ success: false, message: 'Minimum weightage per goal is 10%.' });
    }

    const goal = await prisma.goal.create({
      data: {
        employeeId: req.user.id,
        cycleId: cycle.id,
        title: title.trim(),
        description: description?.trim(),
        thrustArea: thrustArea.trim(),
        uomType,
        uomDirection: uomDirection || 'MIN',
        target: parseFloat(target),
        weightage: wInt,
        status: 'DRAFT',
        timelineDeadline: timelineDeadline ? new Date(timelineDeadline) : null,
      },
    });

    await logAudit({ userId: req.user.id, goalId: goal.id, action: 'GOAL_CREATED', newValue: goal, req });

    res.status(201).json({ success: true, message: 'Goal created successfully.', data: goal });
  } catch (err) {
    next(err);
  }
};

// ──── EMPLOYEE: Update draft goal ───────────────────────────────────────────
const updateGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goalId = parseInt(id);

    const existing = await prisma.goal.findFirst({ where: { id: goalId, employeeId: req.user.id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Goal not found.' });

    if (!['DRAFT', 'REJECTED'].includes(existing.status)) {
      return res.status(400).json({ success: false, message: 'Only DRAFT or REJECTED goals can be edited.' });
    }

    if (existing.isLocked) {
      return res.status(400).json({ success: false, message: 'Goal is locked. Contact admin to unlock.' });
    }

    const allowedFields = ['title', 'description', 'thrustArea', 'uomType', 'uomDirection', 'target', 'weightage', 'timelineDeadline'];
    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = field === 'weightage' ? parseInt(req.body[field]) : req.body[field];
      }
    }

    const updated = await prisma.goal.update({ where: { id: goalId }, data: updateData });
    await logAudit({ userId: req.user.id, goalId, action: 'GOAL_UPDATED', oldValue: existing, newValue: updated, req });

    res.json({ success: true, message: 'Goal updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── EMPLOYEE: Submit goals for approval ───────────────────────────────────
const submitGoals = async (req, res, next) => {
  try {
    const cycleId = parseInt(req.body.cycleId);

    const draftGoals = await prisma.goal.findMany({
      where: { employeeId: req.user.id, cycleId, status: { in: ['DRAFT', 'REJECTED'] } },
    });

    if (draftGoals.length === 0) {
      return res.status(400).json({ success: false, message: 'No draft goals found to submit.' });
    }

    // Validate total weightage = 100 (integer math)
    const allGoals = await prisma.goal.findMany({
      where: { employeeId: req.user.id, cycleId, status: { not: 'APPROVED' } },
    });
    const { valid, errors } = validateWeightage(allGoals);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Validation failed.', errors });
    }

    // Submit all draft/rejected goals
    await prisma.goal.updateMany({
      where: { employeeId: req.user.id, cycleId, status: { in: ['DRAFT', 'REJECTED'] } },
      data: { status: 'SUBMITTED', submittedAt: new Date() },
    });

    for (const g of draftGoals) {
      await logAudit({ userId: req.user.id, goalId: g.id, action: 'GOAL_SUBMITTED', req });
    }

    res.json({ success: true, message: `${draftGoals.length} goal(s) submitted for approval.` });
  } catch (err) {
    next(err);
  }
};

// ──── EMPLOYEE: Delete draft goal ───────────────────────────────────────────
const deleteGoal = async (req, res, next) => {
  try {
    const goalId = parseInt(req.params.id);
    const goal = await prisma.goal.findFirst({ where: { id: goalId, employeeId: req.user.id } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    if (goal.status !== 'DRAFT') return res.status(400).json({ success: false, message: 'Only DRAFT goals can be deleted.' });

    await prisma.goal.delete({ where: { id: goalId } });
    res.json({ success: true, message: 'Goal deleted.' });
  } catch (err) {
    next(err);
  }
};

// ──── MANAGER: Get team goals ───────────────────────────────────────────────
const getTeamGoals = async (req, res, next) => {
  try {
    const { status, cycleId, employeeId } = req.query;

    const where = {};
    if (req.user.role !== 'ADMIN') {
      const subordinates = await prisma.user.findMany({
        where: { managerId: req.user.id },
        select: { id: true },
      });
      where.employeeId = { in: subordinates.map((s) => s.id) };
    }
    if (status) where.status = status;
    if (cycleId) where.cycleId = parseInt(cycleId);
    if (employeeId) where.employeeId = parseInt(employeeId);

    const goals = await prisma.goal.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            employeeId: true,
            manager: { select: { id: true, name: true } },
          },
        },
        cycle: true,
        checkins: true,
      },
      orderBy: { submittedAt: 'desc' },
    });

    res.json({ success: true, data: goals });
  } catch (err) {
    next(err);
  }
};

// ──── MANAGER: Approve goal ─────────────────────────────────────────────────
const approveGoal = async (req, res, next) => {
  try {
    const goalId = parseInt(req.params.id);
    const { editedTarget, editedWeightage, comment } = req.body;

    const goal = await prisma.goal.findFirst({
      where: { id: goalId },
      include: { employee: true },
    });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    if (goal.status !== 'SUBMITTED') return res.status(400).json({ success: false, message: 'Goal must be in SUBMITTED state.' });

    // Verify manager has access; admins may approve organization-wide.
    if (req.user.role !== 'ADMIN' && goal.employee.managerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to approve this goal.' });
    }

    const updateData = {
      status: 'APPROVED',
      isLocked: true,
      approvedById: req.user.id,
      approvedAt: new Date(),
    };
    if (editedTarget !== undefined) updateData.target = parseFloat(editedTarget);
    if (editedWeightage !== undefined) updateData.weightage = parseInt(editedWeightage);

    const updated = await prisma.goal.update({ where: { id: goalId }, data: updateData });
    await logAudit({ userId: req.user.id, goalId, action: 'GOAL_APPROVED', oldValue: goal, newValue: updated, req });

    res.json({ success: true, message: 'Goal approved and locked.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── MANAGER: Reject / Return for rework ──────────────────────────────────
const rejectGoal = async (req, res, next) => {
  try {
    const goalId = parseInt(req.params.id);
    const { comment } = req.body;

    const goal = await prisma.goal.findFirst({ where: { id: goalId }, include: { employee: true } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    if (goal.status !== 'SUBMITTED') return res.status(400).json({ success: false, message: 'Only SUBMITTED goals can be rejected.' });

    if (req.user.role !== 'ADMIN' && goal.employee.managerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updated = await prisma.goal.update({ where: { id: goalId }, data: { status: 'REJECTED' } });
    await logAudit({ userId: req.user.id, goalId, action: 'GOAL_REJECTED', oldValue: goal, newValue: updated, req });

    res.json({ success: true, message: 'Goal returned for rework.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── ADMIN: Unlock goal ────────────────────────────────────────────────────
const unlockGoal = async (req, res, next) => {
  try {
    const goalId = parseInt(req.params.id);
    const goal = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    const updated = await prisma.goal.update({ where: { id: goalId }, data: { isLocked: false } });
    await logAudit({ userId: req.user.id, goalId, action: 'GOAL_UNLOCKED', oldValue: goal, newValue: updated, req });

    res.json({ success: true, message: 'Goal unlocked.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── SHARED GOALS ──────────────────────────────────────────────────────────
const createSharedGoal = async (req, res, next) => {
  try {
    const { title, description, thrustArea, uomType, uomDirection, target, cycleId, employeeIds } = req.body;

    if (!employeeIds || employeeIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one employee must be assigned.' });
    }

    const cycleRecord = await prisma.cycle.findUnique({ where: { id: parseInt(cycleId) } });
    if (!cycleRecord) return res.status(404).json({ success: false, message: 'Cycle not found.' });

    // Create the primary goal owned by the manager/admin
    const goal = await prisma.goal.create({
      data: {
        employeeId: req.user.id,
        cycleId: parseInt(cycleId),
        title: title.trim(),
        description: description?.trim(),
        thrustArea: thrustArea.trim(),
        uomType,
        uomDirection: uomDirection || 'MIN',
        target: parseFloat(target),
        weightage: 0,
        status: 'APPROVED',
        isShared: true,
        isLocked: true,
      },
    });

    // Create shared goal record
    const sharedGoal = await prisma.sharedGoal.create({
      data: { goalId: goal.id, ownerId: req.user.id, cycleId: parseInt(cycleId) },
    });

    // Assign to each employee with default weightage 0 (employee sets their own)
    const assignments = await Promise.all(
      employeeIds.map((empId) =>
        prisma.goalAssignment.create({
          data: { sharedGoalId: sharedGoal.id, employeeId: parseInt(empId), weightage: 0 },
        })
      )
    );

    await logAudit({ userId: req.user.id, goalId: goal.id, action: 'GOAL_SHARED', newValue: { goal, assignments }, req });

    res.status(201).json({ success: true, message: 'Shared goal created and assigned.', data: { goal, sharedGoal, assignments } });
  } catch (err) {
    next(err);
  }
};

// Update weightage on shared goal assignment (employee only action)
const updateAssignmentWeightage = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const { weightage } = req.body;

    const assignment = await prisma.goalAssignment.findFirst({
      where: { id: parseInt(assignmentId), employeeId: req.user.id },
    });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found.' });

    const wInt = parseInt(weightage);
    if (isNaN(wInt) || wInt < 10) {
      return res.status(400).json({ success: false, message: 'Minimum weightage is 10%.' });
    }

    const updated = await prisma.goalAssignment.update({
      where: { id: parseInt(assignmentId) },
      data: { weightage: wInt },
    });

    res.json({ success: true, message: 'Weightage updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

// Get a single goal detail
const getGoalById = async (req, res, next) => {
  try {
    const goalId = parseInt(req.params.id);
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: {
        employee: { select: { id: true, name: true, email: true } },
        cycle: true,
        checkins: { orderBy: { quarter: 'asc' } },
        sharedGoal: { include: { assignments: { include: { employee: { select: { id: true, name: true } } } } } },
        auditLogs: { include: { user: { select: { id: true, name: true } } }, orderBy: { timestamp: 'desc' } },
      },
    });

    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    // RBAC: Employee can only view own goals, Manager can view team, Admin can view all
    if (req.user.role === 'EMPLOYEE' && goal.employeeId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: goal });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyGoals,
  createGoal,
  updateGoal,
  submitGoals,
  deleteGoal,
  getTeamGoals,
  approveGoal,
  rejectGoal,
  unlockGoal,
  createSharedGoal,
  updateAssignmentWeightage,
  getGoalById,
};
