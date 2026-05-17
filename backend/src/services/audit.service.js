const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Immutable audit log writer
 */
const logAudit = async ({ userId, goalId = null, action, oldValue = null, newValue = null, req = null }) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        goalId,
        action,
        oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : null,
        newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : null,
        ipAddress: req?.ip || null,
        userAgent: req?.headers?.['user-agent']?.substring(0, 255) || null,
      },
    });
  } catch (err) {
    console.error('[AUDIT] Failed to write audit log:', err.message);
  }
};

module.exports = { logAudit };
