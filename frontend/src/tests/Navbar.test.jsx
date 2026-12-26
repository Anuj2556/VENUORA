import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import Navbar from '../components/Navbar.jsx';

describe('Navbar', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('hides Events navigation links when logged out and shows Sign In / Get Started', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link', { name: /^events$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
  });

  it('shows bordered user dropdown with Profile and Logout options when logged in', async () => {
    const user = userEvent.setup();
    localStorage.setItem('venuora_token', 'jwt-user');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          user: { id: 'u1', name: 'Aarav Sharma', email: 'aarav@venuora.com', role: 'user' },
        }),
      }),
    );

    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    const userButton = await screen.findByRole('button', { name: /aarav sharma/i });
    expect(screen.getByRole('link', { name: /^events$/i })).toBeInTheDocument();

    await user.click(userButton);
    expect(screen.getByRole('menuitem', { name: /profile/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /logout/i })).toBeInTheDocument();
  });
});
