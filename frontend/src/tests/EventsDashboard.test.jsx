import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import EventsDashboardPage from '../pages/EventsDashboardPage.jsx';

describe('EventsDashboardPage', () => {
  const sampleEvents = [
    {
      _id: 'e1',
      eventCode: 'EVT-01',
      name: 'Venuora Rock Fest',
      venue: 'Mumbai Arena',
      category: 'Concert',
      date: new Date(Date.now() + 86400000 * 5).toISOString(),
      ticketPrice: 1200,
      totalSeats: 100,
      availableSeats: 42,
    },
    {
      _id: 'e2',
      eventCode: 'EVT-02',
      name: 'React Architecture Workshop',
      venue: 'Bengaluru Hub',
      category: 'Workshop',
      date: new Date(Date.now() + 86400000 * 10).toISOString(),
      ticketPrice: 800,
      totalSeats: 50,
      availableSeats: 0,
    },
  ];

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('displays upcoming events with price, seat availability, and supports search & filtering', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ events: sampleEvents }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ events: [sampleEvents[0]] }),
      });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <EventsDashboardPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    const rockFestMatches = await screen.findAllByText('Venuora Rock Fest');
    expect(rockFestMatches.length).toBeGreaterThanOrEqual(1);

    const eventListSection = document.getElementById('event-list');
    expect(within(eventListSection).getByText('Venuora Rock Fest')).toBeInTheDocument();
    expect(within(eventListSection).getByText('React Architecture Workshop')).toBeInTheDocument();
    expect(within(eventListSection).getByText(/^42 seats left$/i)).toBeInTheDocument();
    expect(within(eventListSection).getByText(/sold out/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/search by event name or venue/i), 'Mumbai');
    await user.click(screen.getByRole('button', { name: /category/i }));
    await user.click(screen.getByRole('option', { name: 'Concert' }));
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    const lastCalledUrl = fetchMock.mock.calls[1][0];
    expect(lastCalledUrl).toContain('search=Mumbai');
    expect(lastCalledUrl).toContain('category=Concert');
    expect(screen.queryByText('React Architecture Workshop')).not.toBeInTheDocument();
  });
});
