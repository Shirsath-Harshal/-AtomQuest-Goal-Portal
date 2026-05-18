const bcrypt = require('bcryptjs');
const { logAudit } = require('../services/audit.service');
const prisma = require('../lib/prisma');

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = {
  cycles: { value: null, expiresAt: 0 },
  departments: { value: null, expiresAt: 0 },
};

const getCached = (key) => {
  const entry = cache[key];
  if (!entry || Date.now() >= entry.expiresAt) return null;
  return entry.value;
};

const setCached = (key, value) => {
  cache[key] = { value, expiresAt: Date.now() + CACHE_TTL_MS };
};

const clearCached = (key) => {
  cache[key] = { value: null, expiresAt: 0 };
};

const clearCachedPrefix = (prefix) => {
  Object.keys(cache).forEach((key) => {
    if (key.startsWith(prefix)) clearCached(key);
  });
};

// ──── USERS ──────────────────────────────────────────────────────────────────
const getUsers = async (req, res, next) => {
  try {
    const { role, departmentId, search } = req.query;
    const cacheKey = `users:${JSON.stringify({ role, departmentId, search })}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json({ success: true, data: cached });

    const where = {};
    if (role) where.role = role;
    if (departmentId) where.departmentId = parseInt(departmentId);
    if (search) where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { employeeId: { contains: search } },
    ];

    const users = await prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, employeeId: true, isActive: true, createdAt: true, department: true, manager: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });

    setCached(cacheKey, users);
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, employeeId, departmentId, managerId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashed,
        role: role || 'EMPLOYEE',
        employeeId: employeeId?.trim(),
        departmentId: departmentId ? parseInt(departmentId) : null,
        managerId: managerId ? parseInt(managerId) : null,
      },
    });

    await logAudit({ userId: req.user.id, action: 'USER_CREATED', newValue: { id: user.id, email: user.email }, req });
    clearCachedPrefix('users:');

    const { password: _, ...userOut } = user;
    res.status(201).json({ success: true, message: 'User created.', data: userOut });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const { name, role, departmentId, managerId, isActive } = req.body;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name: name.trim() }),
        ...(role && { role }),
        ...(departmentId !== undefined && { departmentId: departmentId ? parseInt(departmentId) : null }),
        ...(managerId !== undefined && { managerId: managerId ? parseInt(managerId) : null }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    const { password: _, ...userOut } = updated;
    clearCachedPrefix('users:');
    res.json({ success: true, message: 'User updated.', data: userOut });
  } catch (err) {
    next(err);
  }
};

// ──── CYCLES ──────────────────────────────────────────────────────────────────
const getCycles = async (req, res, next) => {
  try {
    const cached = getCached('cycles');
    if (cached) return res.json({ success: true, data: cached });

    const cycles = await prisma.cycle.findMany({ orderBy: [{ year: 'desc' }, { startDate: 'asc' }] });
    setCached('cycles', cycles);
    res.json({ success: true, data: cycles });
  } catch (err) {
    next(err);
  }
};

const createCycle = async (req, res, next) => {
  try {
    const { name, year, phase, startDate, endDate } = req.body;
    const cycle = await prisma.cycle.create({
      data: { name, year: parseInt(year), phase, startDate: new Date(startDate), endDate: new Date(endDate) },
    });
    clearCached('cycles');
    await logAudit({ userId: req.user.id, action: 'CYCLE_UPDATED', newValue: cycle, req });
    res.status(201).json({ success: true, data: cycle });
  } catch (err) {
    next(err);
  }
};

const updateCycle = async (req, res, next) => {
  try {
    const cycleId = parseInt(req.params.id);
    const { isActive, adminOverride, startDate, endDate } = req.body;

    // Deactivate all others in same year if activating this one
    if (isActive) {
      const cycle = await prisma.cycle.findUnique({ where: { id: cycleId } });
      await prisma.cycle.updateMany({ where: { year: cycle.year, id: { not: cycleId } }, data: { isActive: false } });
    }

    const updated = await prisma.cycle.update({
      where: { id: cycleId },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(adminOverride !== undefined && { adminOverride }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
      },
    });
    clearCached('cycles');
    await logAudit({ userId: req.user.id, action: 'CYCLE_UPDATED', newValue: updated, req });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// ──── ESCALATIONS ────────────────────────────────────────────────────────────
const getEscalationLogs = async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;

    const escalations = await prisma.escalation.findMany({
      where,
      include: {
        goal: { select: { id: true, title: true } },
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: escalations });
  } catch (err) {
    next(err);
  }
};

// ──── AUDIT LOGS ─────────────────────────────────────────────────────────────
const getAuditLogs = async (req, res, next) => {
  try {
    const { userId, goalId, action, from, to } = req.query;
    const where = {};
    if (userId) where.userId = parseInt(userId);
    if (goalId) where.goalId = parseInt(goalId);
    if (action) where.action = action;
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp.gte = new Date(from);
      if (to) where.timestamp.lte = new Date(to);
    }

    const logs = await prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, name: true } }, goal: { select: { id: true, title: true } } },
      orderBy: { timestamp: 'desc' },
      take: 500,
    });

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};

// ──── DASHBOARD STATS ────────────────────────────────────────────────────────
const getOrgStats = async (req, res, next) => {
  try {
    const [totalUsers, totalGoals, goalsByStatus, pendingApprovals, lockedGoals] = await Promise.all([
      prisma.user.count({ where: { isActive: true } }),
      prisma.goal.count(),
      prisma.goal.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.goal.count({ where: { status: 'SUBMITTED' } }),
      prisma.goal.count({ where: { isLocked: true } }),
    ]);

    const statusMap = {};
    goalsByStatus.forEach((g) => (statusMap[g.status] = g._count.id));

    res.json({
      success: true,
      data: { totalUsers, totalGoals, pendingApprovals, lockedGoals, goalsByStatus: statusMap },
    });
  } catch (err) {
    next(err);
  }
};

const getDepartments = async (req, res, next) => {
  try {
    const cached = getCached('departments');
    if (cached) return res.json({ success: true, data: cached });

    const departments = await prisma.department.findMany({ orderBy: { name: 'asc' } });
    setCached('departments', departments);
    res.json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers, createUser, updateUser,
  getCycles, createCycle, updateCycle,
  getEscalationLogs, getAuditLogs,
  getOrgStats, getDepartments,
};
