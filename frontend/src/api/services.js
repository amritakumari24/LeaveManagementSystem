import api from './axios';

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export const leaveService = {
  createLeave: async (leaveData) => {
    const response = await api.post('/leave', leaveData);
    return response.data;
  },

  getMyLeaves: async () => {
    const response = await api.get('/leave');
    return response.data;
  },

  getLeaveById: async (id) => {
    const response = await api.get(`/leave/${id}`);
    return response.data;
  },

  updateLeave: async (id, leaveData) => {
    const response = await api.put(`/leave/${id}`, leaveData);
    return response.data;
  },

  deleteLeave: async (id) => {
    const response = await api.delete(`/leave/${id}`);
    return response.data;
  },

  getStatistics: async () => {
    const response = await api.get('/leave/statistics');
    return response.data;
  }
};

export const testService = {
  generateTest: async (requestId) => {
    const response = await api.get(`/test/generate/${requestId}`);
    return response.data;
  },

  submitTest: async (requestId, testData) => {
    const response = await api.post(`/test/submit/${requestId}`, testData);
    return response.data;
  },

  getTestResult: async (requestId) => {
    const response = await api.get(`/test/result/${requestId}`);
    return response.data;
  },

  checkRetryEligibility: async (requestId) => {
    const response = await api.get(`/test/retry-eligibility/${requestId}`);
    return response.data;
  }
};

export const adminService = {
  getAllLeaves: async (params) => {
    const response = await api.get('/admin/leaves', { params });
    return response.data;
  },

  reviewLeave: async (id, reviewData) => {
    const response = await api.post(`/admin/leaves/${id}/review`, reviewData);
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard/stats');
    return response.data;
  },

  addQuestion: async (questionData) => {
    const response = await api.post('/admin/questions', questionData);
    return response.data;
  },

  getAllQuestions: async (params) => {
    const response = await api.get('/admin/questions', { params });
    return response.data;
  },

  deleteQuestion: async (id) => {
    const response = await api.delete(`/admin/questions/${id}`);
    return response.data;
  },

  addSubject: async (subjectData) => {
    const response = await api.post('/admin/subjects', subjectData);
    return response.data;
  },

  getAllSubjects: async () => {
    const response = await api.get('/admin/subjects');
    return response.data;
  }
};
