import { render, screen } from '@testing-library/react';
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

  it('AutoScroll has no pause/play button, scrolls continuously, pauses on interaction, and resumes after 5 seconds', () => {
    vi.useFakeTimers();
    const callbacks = [];
    vi.stubGlobal('requestAnimationFrame', (cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    Element.prototype.scrollBy = vi.fn();

    render(
      <AutoScroll title="Trending & Upcoming" subtitle="Live picks">
        <div>Card 1</div>
        <div>Card 2</div>
      </AutoScroll>,
    );

    expect(screen.queryByRole('button', { name: /pause carousel/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /play carousel/i })).not.toBeInTheDocument();

    const rail = screen.getByTestId('autoscroll-rail');
    Object.defineProperty(rail, 'scrollWidth', { value: 1600, configurable: true });
    Object.defineProperty(rail, 'clientWidth', { value: 600, configurable: true });
    rail.scrollLeft = 0;

    // Trigger next/prev buttons -> should scrollBy and pause for 5 seconds
    const nextBtn = screen.getByRole('button', { name: /scroll next/i });
    nextBtn.click();
    expect(Element.prototype.scrollBy).toHaveBeenCalledTimes(1);

    // During 5s pause window, advancing frames should not auto-increment scrollLeft
    const pausedScrollLeft = rail.scrollLeft;
    vi.advanceTimersByTime(3000);
    callbacks.splice(0).forEach((cb) => cb(performance.now()));
    expect(rail.scrollLeft).toBe(pausedScrollLeft);

    // After 5 seconds pass, auto-scroll resumes
    vi.advanceTimersByTime(2100);
    const loopStart = performance.now();
    callbacks.splice(0).forEach((cb) => cb(loopStart));
    callbacks.splice(0).forEach((cb) => cb(loopStart + 1000));
    expect(rail.scrollLeft).toBeGreaterThan(pausedScrollLeft);

    vi.useRealTimers();
  });
});
