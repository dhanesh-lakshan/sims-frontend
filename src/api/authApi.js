import apiClient from './axiosClient';

export function login(email, password) {
  return apiClient.post('/auth/login', { email, password });
}

export function refreshToken(refreshToken) {
  return apiClient.post('/auth/refresh', { refreshToken });
}

export function logout(refreshToken) {
  return apiClient.post('/auth/logout', { refreshToken });
}

export function changePassword(oldPassword, newPassword) {
  return apiClient.post('/auth/change-password', { oldPassword, newPassword });
}

export function forgotPassword(email) {
  return apiClient.post('/auth/forgot-password', { email });
}

export function resetPassword(token, newPassword) {
  return apiClient.post('/auth/reset-password', { token, newPassword });
}
