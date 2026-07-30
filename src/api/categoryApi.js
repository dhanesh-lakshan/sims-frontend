import apiClient from './axiosClient';

export function getCategories() {
  return apiClient.get('/categories');
}

export function getCategory(id) {
  return apiClient.get(`/categories/${id}`);
}

export function createCategory(payload) {
  return apiClient.post('/categories', payload);
}

export function updateCategory(id, payload) {
  return apiClient.put(`/categories/${id}`, payload);
}

export function deleteCategory(id) {
  return apiClient.delete(`/categories/${id}`);
}
