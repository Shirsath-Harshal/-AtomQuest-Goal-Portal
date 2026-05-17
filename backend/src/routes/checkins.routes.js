const express = require('express');
const router = express.Router();
const { getMyCheckins, submitCheckin, reviewCheckin, getTeamCheckins } = require('../controllers/checkins.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.get('/', authenticate, getMyCheckins);
router.post('/', authenticate, authorize('EMPLOYEE'), submitCheckin);
router.get('/team', authenticate, authorize('MANAGER', 'ADMIN'), getTeamCheckins);
router.put('/:id/review', authenticate, authorize('MANAGER', 'ADMIN'), reviewCheckin);

module.exports = router;
