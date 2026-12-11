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

  it('renders the Venuora branding heading', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /venuora/i })).toBeInTheDocument();
  });
});
