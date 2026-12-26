import { apiRequest } from './client.js';

export function bookEventApi(eventId, ticketQuantity) {
  return apiRequest(`/events/${eventId}/book`, {
    method: 'POST',
    body: { ticketQuantity },
  });
}

export function getMyBookingsApi() {
  return apiRequest('/bookings/me');
}

export function cancelBookingApi(bookingId) {
  return apiRequest(`/bookings/${bookingId}/cancel`, { method: 'POST' });
}
