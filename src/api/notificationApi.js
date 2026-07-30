import apiClient from './axiosClient';

export function getNotifications() {
  return apiClient.get('/notifications');
}

export function markNotificationRead(id) {
  return apiClient.put(`/notifications/${id}/read`);
}
