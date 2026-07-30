import apiClient from './axiosClient';

export function getPurchases() {
  return apiClient.get('/purchases');
}

export function getPurchase(id) {
  return apiClient.get(`/purchases/${id}`);
}

export function searchPurchases({ status = '', fromDate = '', toDate = '', page = 0, size = 10 } = {}) {
  return apiClient.get('/purchases/search', {
    params: {
      status: status || undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page,
      size,
    },
  });
}

export function createPurchase(payload) {
  return apiClient.post('/purchases', payload);
}

export function updatePurchase(id, payload) {
  return apiClient.put(`/purchases/${id}`, payload);
}

export function receivePurchase(id) {
  return apiClient.put(`/purchases/${id}/receive`);
}
