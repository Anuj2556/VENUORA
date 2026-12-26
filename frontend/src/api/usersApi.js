import { apiRequest } from './client.js';

export function getSavedEventsApi() {
  return apiRequest('/users/me/saved-events');
}

export function saveEventApi(eventId) {
  return apiRequest(`/users/me/saved-events/${eventId}`, { method: 'POST' });
}

export function unsaveEventApi(eventId) {
  return apiRequest(`/users/me/saved-events/${eventId}`, { method: 'DELETE' });
}
