import apiClient from './axiosClient';

export function getMyProfile() {
  return apiClient.get('/profile/me');
}

export function updateMyProfile(payload) {
  return apiClient.put('/profile/me', payload);
}
