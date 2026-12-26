import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx';

describe('Password Recovery Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('ForgotPasswordPage displays honest backend status when email delivery is not configured', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          emailSent: false,
          message:
            'No email delivery service is configured on this server. Password reset emails cannot be sent right now.',
        }),
      }),
    );

    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <ForgotPasswordPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/account email/i), 'aarav@venuora.com');
    await user.click(screen.getByRole('button', { name: /request password reset/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/no email delivery service is configured/i);
  });

  it('ResetPasswordPage validates matching passwords, toggles visibility independently, and submits token', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'Password has been reset successfully. You can now log in.',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/reset-password?token=reset-abc-123']}>
        <ThemeProvider>
          <AuthProvider>
            <ResetPasswordPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    const newPwInput = screen.getByLabelText(/^new password$/i);
    const confirmPwInput = screen.getByLabelText(/^confirm password$/i);

    await user.click(screen.getByRole('button', { name: /show new password/i }));
    expect(newPwInput).toHaveAttribute('type', 'text');
    expect(confirmPwInput).toHaveAttribute('type', 'password');

    await user.type(newPwInput, 'secret123');
    await user.type(confirmPwInput, 'mismatch');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/do not match/i);
    expect(fetchMock).not.toHaveBeenCalled();

    await user.clear(confirmPwInput);
    await user.type(confirmPwInput, 'secret123');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/password has been reset successfully/i);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/reset-password');
  });
});
