import { apiRequest } from './client.js';

export function loginApi(email, password) {
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } });
}

export function registerApi(name, email, password) {
  return apiRequest('/auth/register', { method: 'POST', body: { name, email, password } });
}

export function getMeApi(token) {
  return apiRequest('/auth/me', { token });
}

export function changePasswordApi(currentPassword, newPassword) {
  return apiRequest('/auth/change-password', {
    method: 'PATCH',
    body: { currentPassword, newPassword },
  });
}

export function forgotPasswordApi(email) {
  return apiRequest('/auth/forgot-password', { method: 'POST', body: { email } });
}

export function resetPasswordApi(token, newPassword) {
  return apiRequest('/auth/reset-password', { method: 'POST', body: { token, newPassword } });
}
