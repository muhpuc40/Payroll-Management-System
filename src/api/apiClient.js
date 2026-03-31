import axios from 'axios';

// ── Base client ───────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://localhost:7247/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data) => api.post('/Auth/login', data),
  changePassword: (data) => api.put('/Auth/change-password', data),
};

// ── Department ────────────────────────────────────────────────────────────────
export const departmentApi = {
  getAll: () => api.get('/Department'),
  getById: (id) => api.get(`/Department/${id}`),
  create: (data) => api.post('/Department', data),
  update: (id, data) => api.put(`/Department/${id}`, data),
  delete: (id) => api.delete(`/Department/${id}`),
};

// ── Employee ──────────────────────────────────────────────────────────────────
export const employeeApi = {
  getAll: () => api.get('/Employee'),
  getById: (id) => api.get(`/Employee/${id}`),
  create: (data) => api.post('/Employee', data),
  update: (id, data) => api.put(`/Employee/${id}`, data),
  delete: (id) => api.delete(`/Employee/${id}`),
};

// ── Allowance ─────────────────────────────────────────────────────────────────
export const allowanceApi = {
  getAll: () => api.get('/Allowance'),
  create: (data) => api.post('/Allowance', data),
  update: (id, data) => api.put(`/Allowance/${id}`, data),
  delete: (id) => api.delete(`/Allowance/${id}`),
};

// ── Bonus ─────────────────────────────────────────────────────────────────────
export const bonusApi = {
  getAll: () => api.get('/Bonus'),
  create: (data) => api.post('/Bonus', data),
  update: (id, data) => api.put(`/Bonus/${id}`, data),
  delete: (id) => api.delete(`/Bonus/${id}`),
};

// ── Deduction ─────────────────────────────────────────────────────────────────
export const deductionApi = {
  getAll: () => api.get('/Deduction'),
  create: (data) => api.post('/Deduction', data),
  update: (id, data) => api.put(`/Deduction/${id}`, data),
  delete: (id) => api.delete(`/Deduction/${id}`),
};

// ── Attendance ────────────────────────────────────────────────────────────────
export const attendanceApi = {
  getByEmployee: (id, params) => api.get(`/Attendance/${id}`, { params }),
  getSummary: (id, params) => api.get(`/Attendance/summary/${id}`, { params }),
  add: (data) => api.post('/Attendance', data),
  bulkAdd: (data) => api.post('/Attendance/bulk', data),
  update: (id, data) => api.put(`/Attendance/${id}`, data),
  delete: (id) => api.delete(`/Attendance/${id}`),
};

// ── Salary Rules ──────────────────────────────────────────────────────────────
export const salaryRuleApi = {
  getAll: () => api.get('/SalaryRule'),
  create: (data) => api.post('/SalaryRule', data),
  update: (id, data) => api.put(`/SalaryRule/${id}`, data),
  toggle: (id) => api.patch(`/SalaryRule/${id}/toggle`),
  delete: (id) => api.delete(`/SalaryRule/${id}`),
};

// ── Payslip ───────────────────────────────────────────────────────────────────
export const payslipApi = {
  getAll: (params) => api.get('/Payslip', { params }),
  getSummary: (params) => api.get('/Payslip/summary', { params }),
  getById: (id) => api.get(`/Payslip/${id}`),
  getByEmployee: (empId, params) => api.get(`/Payslip/employee/${empId}`, { params }),
  generate: (data) => api.post('/Payslip/generate', data),
  generateAll: (params) => api.post('/Payslip/generate-all', null, { params }),
  approve: (id) => api.put(`/Payslip/${id}/approve`),
  pay: (id) => api.put(`/Payslip/${id}/pay`),
  delete: (id) => api.delete(`/Payslip/${id}`),
};

export default api;
