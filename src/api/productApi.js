import apiClient from './axiosClient';

export function getProducts() {
  return apiClient.get('/products');
}

export function getProduct(id) {
  return apiClient.get(`/products/${id}`);
}

export function searchProducts({ keyword = '', categoryId = '', page = 0, size = 10 } = {}) {
  return apiClient.get('/products/search', {
    params: { keyword, categoryId: categoryId || undefined, page, size },
  });
}

export function createProduct(payload) {
  return apiClient.post('/products', payload);
}

export function updateProduct(id, payload) {
  return apiClient.put(`/products/${id}`, payload);
}

export function deleteProduct(id) {
  return apiClient.delete(`/products/${id}`);
}

export function uploadProductImage(id, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post(`/products/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}
