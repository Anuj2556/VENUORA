import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import AdminLoginPage from '../pages/AdminLoginPage.jsx';
import AdminBookingsPage from '../pages/AdminBookingsPage.jsx';
import AdminUsersPage from '../pages/AdminUsersPage.jsx';
import AdminAnalyticsPage from '../pages/AdminAnalyticsPage.jsx';

describe('Admin Portal Pages', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('AdminLoginPage rejects non-admin attendee logins', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          token: 'jwt-normal-user',
          user: { id: 'u1', name: 'Normal User', email: 'user@venuora.com', role: 'user' },
        }),
      }),
    );

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<div>Admin Overview</div>} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/admin email/i), 'user@venuora.com');
    await user.type(screen.getByLabelText(/^password$/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in as admin/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /restricted to administrator accounts/i,
    );
    expect(localStorage.getItem('venuora_token')).toBeNull();
  });

  it('AdminBookingsPage renders orders and AdminUsersPage renders user accounts', async () => {
    localStorage.setItem('venuora_token', 'jwt-admin');
    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url.endsWith('/auth/me')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              user: { id: 'a1', name: 'Admin', email: 'admin@venuora.com', role: 'admin' },
            }),
          });
        }
        if (url.includes('/admin/bookings')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              bookings: [
                {
                  _id: 'b1',
                  user: { name: 'Riya', email: 'riya@venuora.com' },
                  event: { name: 'Comedy Showcase', eventCode: 'COM-01' },
                  ticketQuantity: 2,
                  totalPrice: 1200,
                  status: 'confirmed',
                  createdAt: new Date().toISOString(),
                },
              ],
            }),
          });
        }
        if (url.includes('/admin/users')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              users: [
                {
                  id: 'u1',
                  name: 'Riya',
                  email: 'riya@venuora.com',
                  role: 'user',
                  bookingCount: 3,
                  createdAt: new Date().toISOString(),
                },
              ],
            }),
          });
        }
        if (url.includes('/admin/analytics')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              analytics: {
                totalConfirmedRevenue: 45000,
                confirmedBookingsCount: 15,
                cancelledBookingsCount: 2,
                totalTicketsSold: 30,
                totalSeats: 100,
                bookedSeats: 30,
                upcomingEvents: 4,
                totalEvents: 5,
                pastEvents: 1,
                totalUsers: 22,
                totalAdmins: 1,
                categoryBreakdown: [
                  { category: 'Music', eventCount: 2, bookedSeats: 20, totalSeats: 50 },
                ],
              },
            }),
          });
        }
        return Promise.reject(new Error(`Unexpected fetch: ${url}`));
      }),
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/bookings']}>
        <ThemeProvider>
          <AuthProvider>
            <AdminBookingsPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Comedy Showcase')).toBeInTheDocument();
    expect(screen.getByText('COM-01')).toBeInTheDocument();
    unmount();

    const usersView = render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <ThemeProvider>
          <AuthProvider>
            <AdminUsersPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('riya@venuora.com')).toBeInTheDocument();
    usersView.unmount();

    render(
      <MemoryRouter initialEntries={['/admin/analytics']}>
        <ThemeProvider>
          <AuthProvider>
            <AdminAnalyticsPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(/45,000/)).toBeInTheDocument();
    expect(screen.getByText(/30% of 100 total seats/i)).toBeInTheDocument();
    expect(screen.getByText(/20 booked \/ 50 seats \(40%\)/i)).toBeInTheDocument();
  });
});
