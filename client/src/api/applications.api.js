import api from './axios';

// Applications API endpoints
export const applicationsApi = {
  // Create a new application
  createApplication: async (applicationData) => {
    const response = await api.post('/api/applications', applicationData);
    return response.data;
  },

  // Get all applications with filtering/pagination
  getApplications: async (params) => {
    const response = await api.get('/api/applications', { params });
    return response.data;
  },

  // Get single application by ID
  getApplicationById: async (id) => {
    const response = await api.get(`/api/applications/${id}`);
    return response.data;
  },

  // Update application (PATCH)
  updateApplication: async (id, payload) => {
    const response = await api.patch(`/api/applications/${id}`, payload);
    return response.data;
  },

  // Delete application
  deleteApplication: async (id) => {
    const response = await api.delete(`/api/applications/${id}`);
    return response.data;
  },

  // Get application stats
  getApplicationStats: async () => {
    const response = await api.get('/api/applications/stats');
    return response.data;
  },
};