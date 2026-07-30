import apiClient from './axiosClient';

export function getSuppliers() {
  return apiClient.get('/suppliers');
}

export function getSupplier(id) {
  return apiClient.get(`/suppliers/${id}`);
}

export function createSupplier(payload) {
  return apiClient.post('/suppliers', payload);
}

export function updateSupplier(id, payload) {
  return apiClient.put(`/suppliers/${id}`, payload);
}

export function deleteSupplier(id) {
  return apiClient.delete(`/suppliers/${id}`);
}
