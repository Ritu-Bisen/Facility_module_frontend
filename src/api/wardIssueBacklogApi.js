import api from './axios';

export const wardIssueBacklogApi = {
  // Shared Fin Year & Mas Item APIs (same as Ward Issue)
  getAccYears: () => api.get('/ward-issue/acc-years'),
  getItemDetails: (itemId) => api.get(`/items/${itemId}/details`),
  getMasItems: () => api.get('/ward-issue/mas-items'),

  // Separate Ward Issue Backlog APIs
  getItems: (facilityId, issueDate) =>
    api.get('/ward-issue-backlog/items', {
      params: { facilityId, ...(issueDate ? { issueDate } : {}) },
    }),
  getFacilityStock: (facilityId, itemId, issueDate) =>
    api.get('/ward-issue-backlog/facility-stock', {
      params: { facilityId, itemId, ...(issueDate ? { issueDate } : {}) },
    }),
  getWards: (facilityId) => api.get(`/ward-issue-backlog/wards?facilityId=${facilityId}`),
  getList: (params) => api.get('/ward-issue-backlog/list', { params }),
  getIncomplete: () => api.get('/ward-issue-backlog/incomplete'),
  generateIssueNo: (facilityId) =>
    api.get(`/ward-issue-backlog/generate-issue-no?facilityId=${facilityId}`),
  createHeader: (payload) => api.post('/ward-issue-backlog/', payload),
  updateHeader: (issueId, payload) => api.put(`/ward-issue-backlog/${issueId}`, payload),
  deleteIssue: (issueId) => api.delete(`/ward-issue-backlog/${issueId}`),
  getIssueItems: (issueId, facilityId) =>
    api.get(`/ward-issue-backlog/${issueId}/items?facilityId=${facilityId}`),
  addIssueItem: (issueId, payload) => api.post(`/ward-issue-backlog/${issueId}/items`, payload),
  updateIssueItem: (issueItemId, payload) =>
    api.put(`/ward-issue-backlog/items/${issueItemId}`, payload),
  deleteIssueItem: (issueItemId) => api.delete(`/ward-issue-backlog/items/${issueItemId}`),
  getBatches: (issueItemId, itemId) =>
    api.get(`/ward-issue-backlog/batches/${issueItemId}/${itemId}`),
  completeIssue: (issueId) => api.post(`/ward-issue-backlog/${issueId}/complete`),
  getPrintDetails: (issueId) => api.get(`/ward-issue-backlog/${issueId}/print`),
};

export default wardIssueBacklogApi;
