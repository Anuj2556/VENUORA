import { apiRequest } from './client.js';

export function getAdminBookingsApi(paramsString = '') {
  return apiRequest(`/admin/bookings${paramsString ? `?${paramsString}` : ''}`);
}

export function getAdminUsersApi(paramsString = '') {
  return apiRequest(`/admin/users${paramsString ? `?${paramsString}` : ''}`);
}

export function getAdminAnalyticsApi() {
  return apiRequest('/admin/analytics');
}
