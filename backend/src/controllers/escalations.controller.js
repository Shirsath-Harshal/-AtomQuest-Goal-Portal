const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/escalations/pending — n8n webhook ready
const getPendingEscalations = async (req, res, next) => {
  try {
    const escalations = await prisma.escalation.findMany({
      where: { status: 'PENDING' },
      include: {
        goal: { select: { id: true, title: true, employeeId: true } },
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ success: true, count: escalations.length, data: escalations });
  } catch (err) {
    next(err);
  }
};

// GET /api/checkins/missed — n8n webhook ready
const getMissedCheckins = async (req, res, next) => {
  try {
    const { quarter } = req.query;
    const q = quarter || 'Q1';

    // All approved goals
    const approvedGoals = await prisma.goal.findMany({
      where: { status: 'APPROVED' },
      select: { id: true, employeeId: true, employee: { select: { name: true, email: true, manager: { select: { email: true, name: true } } } } },
    });

    // Goals that have a check-in for this quarter
    const submittedGoalIds = (await prisma.quarterlyCheckin.findMany({
      where: { quarter: q, submittedAt: { not: null } },
      select: { goalId: true },
    })).map((c) => c.goalId);

    const missed = approvedGoals.filter((g) => !submittedGoalIds.includes(g.id));

    res.json({ success: true, quarter: q, count: missed.length, data: missed });
  } catch (err) {
    next(err);
  }
};

// GET /api/goals/unapproved — n8n webhook ready
const getUnapprovedGoals = async (req, res, next) => {
  try {
    const goals = await prisma.goal.findMany({
      where: { status: 'SUBMITTED' },
      include: {
        employee: { select: { id: true, name: true, email: true, manager: { select: { id: true, name: true, email: true } } } },
        cycle: { select: { name: true } },
      },
      orderBy: { submittedAt: 'asc' },
    });
    res.json({ success: true, count: goals.length, data: goals });
  } catch (err) {
    next(err);
  }
};

// POST /api/escalations — Create escalation
const createEscalation = async (req, res, next) => {
  try {
    const { goalId, toUserId, reason } = req.body;

    const goal = await prisma.goal.findUnique({ where: { id: parseInt(goalId) } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    const escalation = await prisma.escalation.create({
      data: {
        goalId: parseInt(goalId),
        fromUserId: req.user.id,
        toUserId: parseInt(toUserId),
        reason: reason.trim(),
        status: 'PENDING',
      },
    });

    res.status(201).json({ success: true, data: escalation });
  } catch (err) {
    next(err);
  }
};

// PUT /api/escalations/:id/resolve
const resolveEscalation = async (req, res, next) => {
  try {
    const escalationId = parseInt(req.params.id);
    const updated = await prisma.escalation.update({
      where: { id: escalationId },
      data: { status: 'RESOLVED', resolvedAt: new Date() },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// Webhook event emitter (for n8n POST triggers)
const emitWebhookEvent = async (req, res, next) => {
  try {
    const { event, payload } = req.body;
    // In production, forward to n8n webhook URL
    // For now, log and return the event
    console.log(`[WEBHOOK] Event: ${event}`, payload);
    res.json({ success: true, event, received: true, timestamp: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPendingEscalations, getMissedCheckins, getUnapprovedGoals, createEscalation, resolveEscalation, emitWebhookEvent };
