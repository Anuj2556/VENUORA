import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../App.jsx';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ events: [] }),
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the Venuora home link', async () => {
    render(<App />);
    const links = await screen.findAllByRole('link', { name: /venuora/i });
    expect(links.length).toBeGreaterThanOrEqual(1);
    expect(links[0]).toHaveAttribute('href', '/');
  });
});
