import apiClient from './axiosClient';

export function getUsers({ keyword = '', role = '', page = 0, size = 10 } = {}) {
  return apiClient.get('/users', {
    params: { keyword: keyword || undefined, role: role || undefined, page, size },
  });
}

export function getUser(id) {
  return apiClient.get(`/users/${id}`);
}

export function createUser(payload) {
  return apiClient.post('/users', payload);
}

export function updateUser(id, payload) {
  return apiClient.put(`/users/${id}`, payload);
}

export function disableUser(id) {
  return apiClient.put(`/users/${id}/disable`);
}

export function enableUser(id) {
  return apiClient.put(`/users/${id}/enable`);
}

export function updateUserRole(id, roleId) {
  return apiClient.put(`/users/${id}/role`, { roleId });
}
