import apiClient from './axiosClient';

export function getDashboardSummary() {
  return apiClient.get('/dashboard');
}

export function getSalesChart() {
  return apiClient.get('/dashboard/sales-chart');
}

export function getPurchasesChart() {
  return apiClient.get('/dashboard/purchases-chart');
}

export function getInventoryReport() {
  return apiClient.get('/dashboard/reports/inventory');
}

export function getSupplierReport() {
  return apiClient.get('/dashboard/reports/suppliers');
}

export function exportInventoryReport() {
  return apiClient.get('/dashboard/reports/inventory/export', {
    responseType: 'blob',
  });
}
