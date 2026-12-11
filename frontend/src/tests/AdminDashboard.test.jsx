import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import AdminDashboardPage from '../pages/AdminDashboardPage.jsx';
import EventFormPage from '../pages/EventFormPage.jsx';

describe('AdminDashboardPage & EventFormPage', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('venuora_token', 'jwt-admin');
    vi.restoreAllMocks();
  });

  it('lists events, adds seats via custom modal, and deletes an event', async () => {
    const user = userEvent.setup();
    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();

    const sampleEvents = [
      {
        _id: 'e1',
        eventCode: 'EVT-ADM-01',
        name: 'Cloud Conf 2026',
        venue: 'Bengaluru',
        category: 'Conference',
        date: futureDate,
        ticketPrice: 1500,
        totalSeats: 100,
        availableSeats: 40,
      },
    ];

    const fetchMock = vi.fn((url, options) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'a1', name: 'Admin', email: 'admin@venuora.com', role: 'admin' },
          }),
        });
      }
      if (url.includes('/events?includePast=true')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ events: sampleEvents }),
        });
      }
      if (url.endsWith('/events/e1/add-seats') && options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            event: { ...sampleEvents[0], totalSeats: 120, availableSeats: 60 },
          }),
        });
      }
      if (url.endsWith('/events/e1') && options?.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ message: 'Event deleted successfully.' }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminDashboardPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Cloud Conf 2026')).toBeInTheDocument();
    expect(screen.getByText('40 / 100')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add seats/i }));
    const seatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '20');
    await user.click(screen.getByRole('button', { name: /confirm add seats/i }));

    await waitFor(() => {
      expect(screen.getByText('60 / 120')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /delete/i }));
    await user.click(screen.getByRole('button', { name: /delete event/i }));

    await waitFor(() => {
      expect(screen.queryByText('Cloud Conf 2026')).not.toBeInTheDocument();
    });
  });

  it('validates and creates a new event in EventFormPage', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn((url, options) => {
      if (url.endsWith('/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'a1', name: 'Admin', email: 'admin@venuora.com', role: 'admin' },
          }),
        });
      }
      if (url.endsWith('/events') && options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({ event: { _id: 'new1', name: 'Design Jam' } }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/admin/events/new']}>
        <AuthProvider>
          <Routes>
            <Route path="/admin/events/new" element={<EventFormPage />} />
            <Route path="/admin" element={<div>Admin Home</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /create event/i }));
    expect(await screen.findByText(/please fill in all required/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/event code/i), 'EVT-NEW-01');
    await user.type(screen.getByLabelText(/event name/i), 'Design Jam');
    await user.type(screen.getByLabelText(/venue/i), 'Pune Studio');
    const futureInputDate = new Date(Date.now() + 86400000 * 10);
    const dd = String(futureInputDate.getDate()).padStart(2, '0');
    const mm = String(futureInputDate.getMonth() + 1).padStart(2, '0');
    const yyyy = futureInputDate.getFullYear();

    await user.click(screen.getByRole('button', { name: /category/i }));
    await user.click(screen.getByRole('option', { name: 'Workshop' }));
    await user.type(screen.getByLabelText(/date & time/i), `${dd}/${mm}/${yyyy} 06:00 PM`);
    await user.type(screen.getByLabelText(/ticket price/i), '499');
    await user.type(screen.getByLabelText(/total seats/i), '80');

    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(await screen.findByText('Admin Home')).toBeInTheDocument();
  });
});
