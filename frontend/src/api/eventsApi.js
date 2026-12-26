import { apiRequest } from './client.js';

export function listEventsApi(paramsString = '') {
  return apiRequest(`/events${paramsString ? `?${paramsString}` : ''}`);
}

export function getEventByIdApi(id) {
  return apiRequest(`/events/${id}`);
}

export function createEventApi(payload) {
  return apiRequest('/events', { method: 'POST', body: payload });
}

export function updateEventApi(id, payload) {
  return apiRequest(`/events/${id}`, { method: 'PUT', body: payload });
}

export function deleteEventApi(id) {
  return apiRequest(`/events/${id}`, { method: 'DELETE' });
}

export function addSeatsApi(id, seats) {
  return apiRequest(`/events/${id}/add-seats`, { method: 'POST', body: { seats } });
}
