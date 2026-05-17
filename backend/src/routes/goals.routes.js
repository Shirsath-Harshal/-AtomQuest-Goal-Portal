const express = require('express');
const router = express.Router();
const {
  getMyGoals, createGoal, updateGoal, submitGoals, deleteGoal,
  getTeamGoals, approveGoal, rejectGoal, unlockGoal,
  createSharedGoal, updateAssignmentWeightage, getGoalById,
} = require('../controllers/goals.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Employee routes
router.get('/', authenticate, getMyGoals);
router.post('/', authenticate, authorize('EMPLOYEE', 'MANAGER', 'ADMIN'), createGoal);
router.get('/:id', authenticate, getGoalById);
router.put('/:id', authenticate, authorize('EMPLOYEE'), updateGoal);
router.delete('/:id', authenticate, authorize('EMPLOYEE'), deleteGoal);
router.post('/submit', authenticate, authorize('EMPLOYEE'), submitGoals);

// Manager routes
router.get('/manager/team', authenticate, authorize('MANAGER', 'ADMIN'), getTeamGoals);
router.put('/manager/:id/approve', authenticate, authorize('MANAGER', 'ADMIN'), approveGoal);
router.put('/manager/:id/reject', authenticate, authorize('MANAGER', 'ADMIN'), rejectGoal);

// Admin routes
router.put('/admin/:id/unlock', authenticate, authorize('ADMIN'), unlockGoal);

// Shared goals
router.post('/shared', authenticate, authorize('MANAGER', 'ADMIN'), createSharedGoal);
router.put('/assignments/:assignmentId/weightage', authenticate, authorize('EMPLOYEE'), updateAssignmentWeightage);

module.exports = router;
