import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import CheckoutPage from '../pages/CheckoutPage.jsx';

describe('CheckoutPage (Mock Payment)', () => {
  const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.restoreAllMocks();
  });

  function renderCheckout(initialState) {
    return render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/events/e1/checkout',
            search: '?qty=2',
            state: initialState,
          },
        ]}
      >
        <AuthProvider>
          <Routes>
            <Route path="/events/:id/checkout" element={<CheckoutPage />} />
            <Route path="/my-bookings" element={<div>My Bookings Page</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
  }

  it('validates UPI ID and confirms booking upon mock payment', async () => {
    const user = userEvent.setup();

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
      if (url.endsWith('/events/e1')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            event: {
              _id: 'e1',
              eventCode: 'EVT-PAY-01',
              name: 'Venuora Symphony',
              venue: 'Mumbai Opera',
              category: 'Concert',
              date: futureDate,
              ticketPrice: 750,
              totalSeats: 100,
              availableSeats: 20,
            },
          }),
        });
      }
      if (url.endsWith('/events/e1/book') && options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({
            booking: {
              _id: 'b123',
              ticketQuantity: 2,
              ticketPriceAtBooking: 750,
              totalPrice: 1500,
              status: 'confirmed',
            },
          }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);
    renderCheckout();

    expect(await screen.findByText('Venuora Symphony')).toBeInTheDocument();
    expect(screen.getByTestId('checkout-total')).toHaveTextContent('1,500');

    await user.click(screen.getByRole('button', { name: /pay/i }));
    expect(await screen.findByText(/please enter a valid upi id/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/upi id/i), 'alice@okaxis');
    await user.click(screen.getByRole('button', { name: /pay/i }));

    expect(await screen.findByText(/payment successful & booking confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/b123/i)).toBeInTheDocument();
  });

  it('validates card details when Card payment method is selected and handles booking conflict', async () => {
    const user = userEvent.setup();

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
      if (url.endsWith('/events/e1')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            event: {
              _id: 'e1',
              eventCode: 'EVT-PAY-01',
              name: 'Venuora Symphony',
              venue: 'Mumbai Opera',
              category: 'Concert',
              date: futureDate,
              ticketPrice: 500,
              totalSeats: 100,
              availableSeats: 5,
            },
          }),
        });
      }
      if (url.endsWith('/events/e1/book') && options?.method === 'POST') {
        return Promise.resolve({
          ok: false,
          status: 409,
          json: async () => ({ message: 'Only 1 seat(s) available for this event.' }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);
    renderCheckout();

    expect(await screen.findByText('Venuora Symphony')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /card/i }));

    await user.type(screen.getByLabelText(/card number/i), '4242424242424242');
    await user.type(screen.getByLabelText(/expiry/i), '12/29');
    await user.type(screen.getByLabelText(/cvv/i), '123');
    await user.click(screen.getByRole('button', { name: /pay/i }));

    await waitFor(() => {
      expect(screen.getByText(/only 1 seat\(s\) available/i)).toBeInTheDocument();
    });
  });
});
