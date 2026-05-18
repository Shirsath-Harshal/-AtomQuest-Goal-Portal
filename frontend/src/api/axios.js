import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

// ── Request interceptor: attach token ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('aq_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 auto-logout ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('aq_token');
      localStorage.removeItem('aq_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ── Goals ─────────────────────────────────────────────────────────────────────
export const goalsAPI = {
  getMyGoals: (params) => api.get('/goals', { params }),
  createGoal: (data) => api.post('/goals', data),
  updateGoal: (id, data) => api.put(`/goals/${id}`, data),
  deleteGoal: (id) => api.delete(`/goals/${id}`),
  submitGoals: (data) => api.post('/goals/submit', data),
  getGoalById: (id) => api.get(`/goals/${id}`),
  // Manager
  getTeamGoals: (params) => api.get('/goals/manager/team', { params }),
  approveGoal: (id, data) => api.put(`/goals/manager/${id}/approve`, data),
  rejectGoal: (id, data) => api.put(`/goals/manager/${id}/reject`, data),
  // Admin
  unlockGoal: (id) => api.put(`/goals/admin/${id}/unlock`),
  // Shared
  createSharedGoal: (data) => api.post('/goals/shared', data),
  updateAssignmentWeightage: (assignmentId, data) => api.put(`/goals/assignments/${assignmentId}/weightage`, data),
};

// ── Check-ins ─────────────────────────────────────────────────────────────────
export const checkinsAPI = {
  getMyCheckins: (params) => api.get('/checkins', { params }),
  submitCheckin: (data) => api.post('/checkins', data),
  getTeamCheckins: (params) => api.get('/checkins/team', { params }),
  reviewCheckin: (id, data) => api.put(`/checkins/${id}/review`, data),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  getCycles: () => api.get('/admin/cycles'),
  createCycle: (data) => api.post('/admin/cycles', data),
  updateCycle: (id, data) => api.put(`/admin/cycles/${id}`, data),
  getEscalationLogs: (params) => api.get('/admin/escalations', { params }),
  resolveEscalation: (id) => api.put(`/escalations/${id}/resolve`),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  getOrgStats: () => api.get('/admin/stats'),
  getDepartments: () => api.get('/admin/departments'),
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportsAPI = {
  getAchievementReport: (params) => api.get('/reports/achievements', { params }),
  getCompletionDashboard: (params) => api.get('/reports/completion', { params }),
  getAnalytics: (params) => api.get('/reports/analytics', { params }),
  exportCsv: (params) => api.get('/reports/export/csv', { params, responseType: 'blob' }),
};

// ── Automation / n8n ─────────────────────────────────────────────────────────
export const automationAPI = {
  getPendingEscalations: () => api.get('/escalations/pending'),
  getMissedCheckins: (params) => api.get('/checkins/missed', { params }),
  getUnapprovedGoals: () => api.get('/goals/unapproved'),
  createEscalation: (data) => api.post('/escalations', data),
  resolveEscalation: (id) => api.put(`/escalations/${id}/resolve`),
};
