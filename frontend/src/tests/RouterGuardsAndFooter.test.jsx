import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import App from '../App.jsx';

describe('Routing Guards, 404 NotFound & Role-Aware SiteFooter', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  function stubEventsOnly() {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ events: [] }),
      }),
    );
  }

  it('shows custom 404 page for unreachable routes such as /admin/dashboardw', async () => {
    stubEventsOnly();
    window.history.pushState({}, '', '/admin/dashboardw');

    render(<App />);

    expect(await screen.findByText(/404/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('blocks direct URL access to protected attendee and admin pages when logged out', async () => {
    stubEventsOnly();
    window.history.pushState({}, '', '/admin/users');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /direct access blocked/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/registered users/i)).not.toBeInTheDocument();
  });

  it('blocks normal users from directly accessing admin URLs with a 403 restriction page', async () => {
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          user: { id: 'u1', name: 'Aarav', email: 'aarav@venuora.com', role: 'user' },
        }),
      }),
    );

    window.history.pushState({}, '', '/admin/analytics');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /administrator access required/i }),
    ).toBeInTheDocument();
  });

  it('renders SiteFooter links dynamically for logged-out, user, and admin states', async () => {
    // 1. Logged out
    const { unmount } = render(
      <MemoryRouter initialEntries={['/login']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="*" element={<SiteFooter />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /discover events/i })).toBeInTheDocument();
    const attendeeLoginLink = screen.getByRole('link', { name: /attendee login/i });
    expect(attendeeLoginLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /admin login/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my bookings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin dashboard/i })).not.toBeInTheDocument();
    unmount();

    // 2. Normal user logged in
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          user: { id: 'u1', name: 'Aarav', email: 'aarav@venuora.com', role: 'user' },
        }),
      }),
    );

    const userFooter = render(
      <MemoryRouter initialEntries={['/my-bookings']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="*" element={<SiteFooter />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    const myBookingsLink = await screen.findByRole('link', { name: /my bookings/i });
    expect(myBookingsLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /discover events/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^dashboard$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /attendee login/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin dashboard/i })).not.toBeInTheDocument();
    userFooter.unmount();

    // 3. Admin logged in
    localStorage.setItem('venuora_token', 'jwt-admin');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          user: { id: 'a1', name: 'Admin', email: 'admin@venuora.com', role: 'admin' },
        }),
      }),
    );

    render(
      <MemoryRouter initialEntries={['/admin/bookings']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="*" element={<SiteFooter />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    const adminDashLink = await screen.findByRole('link', { name: /admin dashboard/i });
    expect(adminDashLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /discover events/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my bookings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /attendee login/i })).not.toBeInTheDocument();
  });

  it('renders custom 404 page when fetching an event returns 404 or network fetch fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Event not found.' }),
      }),
    );

    window.history.pushState({}, '', '/events/non-existent-id');
    render(<App />);

    expect(await screen.findByText(/error 404/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /event not found/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();

    // Also test network/fetch failure on EventsDashboardPage ("/")
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(await screen.findByRole('heading', { name: /unable to fetch events/i })).toBeInTheDocument();
    expect(screen.getByText(/unable to fetch data from the venuora server/i)).toBeInTheDocument();
  });
});
