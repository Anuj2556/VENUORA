import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import EventDetailsPage from '../pages/EventDetailsPage.jsx';

describe('EventDetailsPage & Booking Widget', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.restoreAllMocks();
  });

  function renderDetails() {
    return render(
      <MemoryRouter initialEntries={['/events/e1']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="/events/:id" element={<EventDetailsPage />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );
  }

  it('calculates total price live and confirms booking inside BookingModal', async () => {
    const user = userEvent.setup();
    const futureDate = new Date(Date.now() + 86400000 * 4).toISOString();

    const fetchMock = vi.fn((url) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Alice', email: 'alice@venuora.com', role: 'user' },
          }),
        });
      }
      if (url.endsWith('/events/e1')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            event: {
              _id: 'e1',
              eventCode: 'EVT-LIVE-01',
              name: 'Indie Jazz Night',
              description: 'Live jazz performance',
              venue: 'Pune Amphitheatre',
              category: 'Concert',
              date: futureDate,
              ticketPrice: 500,
              totalSeats: 50,
              availableSeats: 5,
            },
          }),
        });
      }
      if (url.endsWith('/events/e1/book')) {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({
            booking: {
              _id: 'b1',
              ticketQuantity: 3,
              totalPrice: 1500,
              status: 'confirmed',
            },
          }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);
    renderDetails();

    expect(await screen.findByText('Indie Jazz Night')).toBeInTheDocument();
    expect(screen.queryByText('EVT-LIVE-01')).not.toBeInTheDocument();
    const qtyInput = screen.getByLabelText(/ticket quantity/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '3');

    expect(screen.getByTestId('total-price')).toHaveTextContent('1,500');

    await user.click(screen.getByRole('button', { name: /book tickets/i }));

    expect(await screen.findByRole('heading', { name: /confirm your seats/i })).toBeInTheDocument();
    expect(screen.getByTestId('modal-total-price')).toHaveTextContent('1,500');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/booking confirmed by server!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/no real payment was taken/i)).toBeInTheDocument();
  });

  it('disables booking when event is sold out', async () => {
    const futureDate = new Date(Date.now() + 86400000 * 4).toISOString();

    const fetchMock = vi.fn((url) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Alice', email: 'alice@venuora.com', role: 'user' },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          event: {
            _id: 'e1',
            eventCode: 'EVT-SOLD',
            name: 'Sold Out Concert',
            venue: 'Delhi',
            category: 'Concert',
            date: futureDate,
            ticketPrice: 900,
            totalSeats: 100,
            availableSeats: 0,
          },
        }),
      });
    });

    vi.stubGlobal('fetch', fetchMock);
    renderDetails();

    expect(await screen.findByText('Sold Out Concert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('prevents admin accounts from booking tickets', async () => {
    const futureDate = new Date(Date.now() + 86400000 * 4).toISOString();

    const fetchMock = vi.fn((url) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'a1', name: 'Admin', email: 'admin@venuora.com', role: 'admin' },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          event: {
            _id: 'e1',
            eventCode: 'EVT-LIVE-01',
            name: 'Indie Jazz Night',
            venue: 'Pune',
            category: 'Concert',
            date: futureDate,
            ticketPrice: 500,
            totalSeats: 50,
            availableSeats: 10,
          },
        }),
      });
    });

    vi.stubGlobal('fetch', fetchMock);
    renderDetails();

    expect(await screen.findByText('Indie Jazz Night')).toBeInTheDocument();
    expect(screen.getByText(/admin accounts cannot book tickets/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /book tickets/i })).not.toBeInTheDocument();
  });
});
