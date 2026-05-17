const express = require('express');
const router = express.Router();
const { getAchievementReport, getCompletionDashboard, getAnalytics, exportCsv } = require('../controllers/reports.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.get('/achievements', authenticate, authorize('MANAGER', 'ADMIN'), getAchievementReport);
router.get('/completion', authenticate, authorize('MANAGER', 'ADMIN'), getCompletionDashboard);
router.get('/analytics', authenticate, authorize('MANAGER', 'ADMIN'), getAnalytics);
router.get('/export/csv', authenticate, authorize('MANAGER', 'ADMIN'), exportCsv);

module.exports = router;
