import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import AttendeeDashboardPage from '../pages/AttendeeDashboardPage.jsx';

describe('AttendeeDashboardPage', () => {
  const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.restoreAllMocks();
  });

  it('shows overview booking metrics and lets attendees switch to Saved Events and unsave an event', async () => {
    const user = userEvent.setup();
    const savedEvent = {
      _id: 'ev1',
      eventCode: 'EVT-901',
      name: 'Sunset Indie Fest',
      venue: 'Mumbai Courtyard',
      category: 'Music',
      date: futureDate,
      ticketPrice: 950,
      totalSeats: 100,
      availableSeats: 40,
    };

    const fetchMock = vi.fn((url, options = {}) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Priya Mehta', email: 'priya@venuora.com', role: 'user' },
          }),
        });
      }
      if (url.endsWith('/bookings/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            bookings: [
              {
                _id: 'bk1',
                ticketQuantity: 2,
                totalPrice: 1900,
                status: 'confirmed',
                event: savedEvent,
              },
            ],
          }),
        });
      }
      if (url.endsWith('/users/me/saved-events') && (!options.method || options.method === 'GET')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ savedEvents: [savedEvent] }),
        });
      }
      if (url.endsWith('/users/me/saved-events/ev1') && options.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ savedEvents: [] }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <AttendeeDashboardPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/welcome back, priya mehta/i)).toBeInTheDocument();
    expect(screen.getByText('Sunset Indie Fest')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /saved events/i }));
    const unsaveButton = await screen.findByRole('button', { name: /remove .* from saved events/i });
    expect(unsaveButton).toBeInTheDocument();

    await user.click(unsaveButton);
    await waitFor(() => {
      expect(screen.getByText(/no saved events yet/i)).toBeInTheDocument();
    });
  });
});
