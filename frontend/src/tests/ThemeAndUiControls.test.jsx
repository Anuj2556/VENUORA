import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ThemeProvider, THEME_STORAGE_KEY, useTheme } from '../context/ThemeContext.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import AutoScroll from '../components/AutoScroll.jsx';

function ThemeProbe() {
  const { theme, isDark, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <span data-testid="dark-flag">{String(isDark)}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle Theme
      </button>
    </div>
  );
}

describe('ThemeContext, PasswordInput & AutoScroll', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-theme');
    vi.restoreAllMocks();
  });

  it('uses system dark preference on first visit and persists manual theme toggles under venuora-theme', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(screen.getByTestId('dark-flag')).toHaveTextContent('true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button', { name: /toggle theme/i }));

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('toggles PasswordInput visibility independently with accessible aria-pressed labels', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <PasswordInput id="pw-1" label="New Password" value="secret1" onChange={() => {}} />
        <PasswordInput id="pw-2" label="Confirm Password" value="secret2" onChange={() => {}} />
      </div>,
    );

    const input1 = screen.getByLabelText(/^new password$/i);
    const input2 = screen.getByLabelText(/^confirm password$/i);
    expect(input1).toHaveAttribute('type', 'password');
    expect(input2).toHaveAttribute('type', 'password');

    const toggle1 = screen.getByRole('button', { name: /show new password/i });
    await user.click(toggle1);

    expect(input1).toHaveAttribute('type', 'text');
    expect(input2).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: /hide new password/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('AutoScroll renders a rotating banner carousel with no pause/play button, auto-rotates, pauses 5s on interaction, then resumes', () => {
    vi.useFakeTimers();

    render(
      <AutoScroll title="Spotlight Banner Carousel" subtitle="Live picks">
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </AutoScroll>,
    );

    expect(screen.queryByRole('button', { name: /pause carousel/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /play carousel/i })).not.toBeInTheDocument();

    const track = screen.getByTestId('autoscroll-track');
    expect(track).toHaveStyle({ transform: 'translateX(-0%)' });

    // Auto-rotates after 4s
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(track).toHaveStyle({ transform: 'translateX(-100%)' });

    // User clicks Next -> jumps to slide 3 (200%) and pauses auto-rotation for 5 seconds
    const nextBtn = screen.getByRole('button', { name: /scroll next/i });
    act(() => {
      nextBtn.click();
    });
    expect(track).toHaveStyle({ transform: 'translateX(-200%)' });

    // 4s into the 5s pause window -> still on slide 3 (paused)
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(track).toHaveStyle({ transform: 'translateX(-200%)' });

    // Finish 5s pause (+1000ms) so React re-arms the 4s rotation interval, then advance 4000ms
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(track).toHaveStyle({ transform: 'translateX(-0%)' });

    vi.useRealTimers();
  });
});
