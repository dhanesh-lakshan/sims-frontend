import apiClient from './axiosClient';

export function getAuditLogs({ page = 0, size = 10 } = {}) {
  return apiClient.get('/audit-logs', { params: { page, size } });
}
