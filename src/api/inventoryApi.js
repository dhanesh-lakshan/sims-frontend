import apiClient from './axiosClient';

export function adjustInventory(payload) {
  return apiClient.post('/inventory/adjust', payload);
}

export function getInventoryHistory({ productId = '', page = 0, size = 10 } = {}) {
  return apiClient.get('/inventory/history', {
    params: { productId: productId || undefined, page, size },
  });
}
