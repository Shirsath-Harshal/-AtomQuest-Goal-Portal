const express = require('express');
const router = express.Router();
const {
  getUsers, createUser, updateUser,
  getCycles, createCycle, updateCycle,
  getEscalationLogs, getAuditLogs,
  getOrgStats, getDepartments,
} = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const adminOnly = [authenticate, authorize('ADMIN')];
const adminOrManager = [authenticate, authorize('ADMIN', 'MANAGER')];

router.get('/users', ...adminOnly, getUsers);
router.post('/users', ...adminOnly, createUser);
router.put('/users/:id', ...adminOnly, updateUser);

router.get('/cycles', authenticate, getCycles);
router.post('/cycles', ...adminOnly, createCycle);
router.put('/cycles/:id', ...adminOnly, updateCycle);

router.get('/escalations', ...adminOrManager, getEscalationLogs);
router.get('/audit-logs', ...adminOnly, getAuditLogs);
router.get('/stats', ...adminOrManager, getOrgStats);
router.get('/departments', authenticate, getDepartments);

module.exports = router;
