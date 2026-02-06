import axios from 'axios';

const API_BASE = 'http://localhost:8081/api';

export const planApi = {
  getAll: () => axios.get(`${API_BASE}/plans`),
  getById: (id) => axios.get(`${API_BASE}/plans/${id}`),
  create: (data) => axios.post(`${API_BASE}/plans`, data),
  update: (id, data) => axios.put(`${API_BASE}/plans/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE}/plans/${id}`),
};

export const memberApi = {
  getAll: () => axios.get(`${API_BASE}/members`),
  getByPlanId: (planId) => axios.get(`${API_BASE}/plans/${planId}/members`),
  add: (planId, name, activity) =>
    axios.post(`${API_BASE}/plans/${planId}/members`, null, {
      params: { name, activity }
    }),
  delete: (id) => axios.delete(`${API_BASE}/members/${id}`),
   import: (file) => axios.post(`${API_BASE}/members/import`, file, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  export: () => `${API_BASE}/members/export`
};