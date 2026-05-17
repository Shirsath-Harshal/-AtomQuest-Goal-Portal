const { PrismaClient } = require('@prisma/client');
const { calculateProgressScore, calculateWeightedScore } = require('../services/progress.service');

const prisma = new PrismaClient();

// ──── ACHIEVEMENT REPORT ─────────────────────────────────────────────────────
const getAchievementReport = async (req, res, next) => {
  try {
    const { cycleId, departmentId, employeeId } = req.query;

    const where = { status: 'APPROVED' };
    if (cycleId) where.cycleId = parseInt(cycleId);
    if (employeeId) where.employeeId = parseInt(employeeId);
    if (departmentId) {
      const deptUsers = await prisma.user.findMany({ where: { departmentId: parseInt(departmentId) }, select: { id: true } });
      where.employeeId = { in: deptUsers.map((u) => u.id) };
    }

    const goals = await prisma.goal.findMany({
      where,
      include: {
        employee: { select: { id: true, name: true, employeeId: true, department: true } },
        cycle: true,
        checkins: { orderBy: { quarter: 'asc' } },
      },
      orderBy: [{ employeeId: 'asc' }, { weightage: 'desc' }],
    });

    // Group by employee
    const byEmployee = {};
    for (const goal of goals) {
      const empId = goal.employeeId;
      if (!byEmployee[empId]) {
        byEmployee[empId] = { employee: goal.employee, goals: [], overallScore: 0 };
      }
      const latestCheckin = goal.checkins[goal.checkins.length - 1];
      const progressScore = latestCheckin?.progressScore
        ? parseFloat(latestCheckin.progressScore)
        : calculateProgressScore({
            uomDirection: goal.uomDirection,
            target: parseFloat(goal.target),
            achievement: goal.currentAchievement ? parseFloat(goal.currentAchievement) : null,
            timelineDeadline: goal.timelineDeadline,
          });

      byEmployee[empId].goals.push({
        ...goal,
        progressScore,
        latestCheckin,
      });
    }

    // Calculate weighted overall scores
    for (const empId in byEmployee) {
      byEmployee[empId].overallScore = calculateWeightedScore(byEmployee[empId].goals);
    }

    res.json({ success: true, data: Object.values(byEmployee) });
  } catch (err) {
    next(err);
  }
};

// ──── COMPLETION DASHBOARD ───────────────────────────────────────────────────
const getCompletionDashboard = async (req, res, next) => {
  try {
    const { cycleId } = req.query;
    const where = {};
    if (cycleId) where.cycleId = parseInt(cycleId);

    const cycles = await prisma.cycle.findMany({ where: { phase: { not: 'GOAL_SETTING' } }, orderBy: { startDate: 'asc' } });
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

    const approvedGoals = await prisma.goal.findMany({
      where: { ...where, status: 'APPROVED' },
      select: { id: true, employeeId: true, cycleId: true },
    });

    const checkins = await prisma.quarterlyCheckin.findMany({
      where: { goalId: { in: approvedGoals.map((g) => g.id) } },
      select: { goalId: true, quarter: true, submittedAt: true, status: true, userId: true },
    });

    const checkinMap = {};
    for (const c of checkins) {
      checkinMap[`${c.goalId}-${c.quarter}`] = c;
    }

    const report = quarters.map((q) => {
      const total = approvedGoals.length;
      const completed = approvedGoals.filter((g) => checkinMap[`${g.id}-${q}`]?.submittedAt).length;
      return { quarter: q, total, completed, pending: total - completed, rate: total ? Math.round((completed / total) * 100) : 0 };
    });

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// ──── ANALYTICS ──────────────────────────────────────────────────────────────
const getAnalytics = async (req, res, next) => {
  try {
    const { cycleId } = req.query;
    const where = {};
    if (cycleId) where.cycleId = parseInt(cycleId);

    const [byThrustArea, byUomType, goalStatusDist] = await Promise.all([
      prisma.goal.groupBy({ by: ['thrustArea'], where, _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
      prisma.goal.groupBy({ by: ['uomType'], where, _count: { id: true } }),
      prisma.goal.groupBy({ by: ['status'], where, _count: { id: true } }),
    ]);

    // QoQ trend: Average progress per quarter
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
    const qoqTrend = await Promise.all(
      quarters.map(async (q) => {
        const checkins = await prisma.quarterlyCheckin.findMany({
          where: { quarter: q, progressScore: { not: null } },
          select: { progressScore: true },
        });
        const avg = checkins.length
          ? checkins.reduce((sum, c) => sum + parseFloat(c.progressScore), 0) / checkins.length
          : 0;
        return { quarter: q, avgProgress: parseFloat(avg.toFixed(2)) };
      })
    );

    res.json({
      success: true,
      data: {
        byThrustArea: byThrustArea.map((r) => ({ name: r.thrustArea, count: r._count.id })),
        byUomType: byUomType.map((r) => ({ name: r.uomType, count: r._count.id })),
        goalStatusDist: goalStatusDist.map((r) => ({ status: r.status, count: r._count.id })),
        qoqTrend,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ──── CSV EXPORT ──────────────────────────────────────────────────────────────
const exportCsv = async (req, res, next) => {
  try {
    const { cycleId } = req.query;
    const where = { status: 'APPROVED' };
    if (cycleId) where.cycleId = parseInt(cycleId);

    const goals = await prisma.goal.findMany({
      where,
      include: {
        employee: { select: { name: true, employeeId: true, department: true } },
        cycle: { select: { name: true } },
        checkins: true,
      },
    });

    const rows = ['Employee Name,Employee ID,Department,Cycle,Goal Title,Thrust Area,UoM Type,Target,Weightage,Q1 Achievement,Q2 Achievement,Q3 Achievement,Q4 Achievement,Overall Progress'];
    for (const g of goals) {
      const cMap = {};
      for (const c of g.checkins) cMap[c.quarter] = parseFloat(c.actualAchievement);
      rows.push([
        g.employee.name, g.employee.employeeId, g.employee.department?.name || '',
        g.cycle.name, `"${g.title}"`, g.thrustArea, g.uomType,
        g.target, g.weightage,
        cMap['Q1'] ?? '', cMap['Q2'] ?? '', cMap['Q3'] ?? '', cMap['Q4'] ?? '',
        g.progressScore ?? '',
      ].join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="achievement_report.csv"');
    res.send(rows.join('\n'));
  } catch (err) {
    next(err);
  }
};

module.exports = { getAchievementReport, getCompletionDashboard, getAnalytics, exportCsv };
