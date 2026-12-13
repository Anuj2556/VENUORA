import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import MyBookingsPage from '../pages/MyBookingsPage.jsx';

describe('MyBookingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.restoreAllMocks();
  });

  it('displays user bookings and cancels an eligible confirmed booking via custom modal', async () => {
    const user = userEvent.setup();
    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();
    const pastDate = new Date(Date.now() - 86400000 * 2).toISOString();

    const bookings = [
      {
        _id: 'b1',
        ticketQuantity: 2,
        ticketPriceAtBooking: 750,
        totalPrice: 1500,
        bookingDate: new Date().toISOString(),
        status: 'confirmed',
        event: {
          _id: 'e1',
          eventCode: 'EVT-UP-1',
          name: 'Venuora Rock Night',
          venue: 'Mumbai Dome',
          date: futureDate,
        },
      },
      {
        _id: 'b2',
        ticketQuantity: 1,
        ticketPriceAtBooking: 500,
        totalPrice: 500,
        bookingDate: pastDate,
        status: 'confirmed',
        event: {
          _id: 'e2',
          eventCode: 'EVT-PAST-1',
          name: 'Past Workshop',
          venue: 'Delhi Hub',
          date: pastDate,
        },
      },
    ];

    const fetchMock = vi.fn((url, options) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Alice', email: 'alice@venuora.com', role: 'user' },
          }),
        });
      }
      if (url.endsWith('/bookings/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ bookings }),
        });
      }
      if (url.endsWith('/bookings/b1/cancel') && options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            booking: { ...bookings[0], status: 'cancelled' },
          }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Venuora Rock Night')).toBeInTheDocument();
    expect(screen.getByText('Past Workshop')).toBeInTheDocument();

    // Only the upcoming confirmed booking should have a Cancel Booking button
    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm cancellation/i }));

    await waitFor(() => {
      const booking = screen.getByText('Venuora Rock Night').closest('article');
      expect(within(booking).getByText(/^cancelled$/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/booking cancelled and seats restored/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
