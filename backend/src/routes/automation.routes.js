const express = require('express');
const router = express.Router();
const {
  getPendingEscalations, getMissedCheckins, getUnapprovedGoals,
  createEscalation, resolveEscalation, emitWebhookEvent,
} = require('../controllers/escalations.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// n8n automation-ready endpoints (no auth required for webhook polling — secure via API key in production)
router.get('/escalations/pending', authenticate, authorize('ADMIN', 'MANAGER'), getPendingEscalations);
router.get('/checkins/missed', authenticate, authorize('ADMIN', 'MANAGER'), getMissedCheckins);
router.get('/goals/unapproved', authenticate, authorize('ADMIN', 'MANAGER'), getUnapprovedGoals);

// Escalation management
router.post('/escalations', authenticate, createEscalation);
router.put('/escalations/:id/resolve', authenticate, authorize('ADMIN', 'MANAGER'), resolveEscalation);

// Webhook event receiver (for n8n to send events back)
router.post('/webhook', emitWebhookEvent);

module.exports = router;
