import apiClient from './axiosClient';

export function getSales() {
  return apiClient.get('/sales');
}

export function getSale(id) {
  return apiClient.get(`/sales/${id}`);
}

export function searchSales({ status = '', fromDate = '', toDate = '', page = 0, size = 10 } = {}) {
  return apiClient.get('/sales/search', {
    params: {
      status: status || undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page,
      size,
    },
  });
}

export function createSale(payload) {
  return apiClient.post('/sales', payload);
}

export function cancelSale(id) {
  return apiClient.put(`/sales/${id}/cancel`);
}
