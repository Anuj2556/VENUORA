import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Moon, ShieldCheck, Sun, Ticket, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { changePasswordApi } from '../api/authApi.js';
import { formatEventDate } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import PasswordInput from '../components/PasswordInput.jsx';

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const dialogRef = useRef(null);
  const currentPasswordRef = useRef(null);
  const savingRef = useRef(false);
  savingRef.current = savingPassword;

  useEffect(() => {
    if (!passwordDialogOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    currentPasswordRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !savingRef.current) {
        setPasswordDialogOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [passwordDialogOpen]);

  if (!user) return null;

  function openPasswordDialog() {
    setPasswordError('');
    setPasswordMessage('');
    setPasswordDialogOpen(true);
  }

  function closePasswordDialog() {
    if (savingPassword) return;
    setPasswordDialogOpen(false);
    setPasswordError('');
    setPasswordMessage('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (!currentPassword || !newPassword) {
      setPasswordError('Enter your current password and a new password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Your new password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError('Choose a new password that differs from your current one.');
      return;
    }

    setSavingPassword(true);
    try {
      const result = await changePasswordApi(currentPassword, newPassword);
      setPasswordMessage(result.message || 'Your password has been updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="rounded-3xl border border-border bg-card p-6 shadow-brand sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                {user.name}
              </h1>
              <StatusBadge variant="available">
                <span className="capitalize">{user.role}</span>
              </StatusBadge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-border pt-5 text-sm text-muted sm:grid-cols-2">
          <p>
            <span className="font-semibold text-foreground">Account role:</span>{' '}
            <span className="capitalize">{user.role}</span>
          </p>
          {user.createdAt && (
            <p>
              <span className="font-semibold text-foreground">Member since:</span>{' '}
              {formatEventDate(user.createdAt)}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {!isAdmin && (
            <Link
              to="/my-bookings"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My Bookings
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Browse Events
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/20"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={openPasswordDialog}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Change password
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Light Theme' : 'Dark Theme'}
          </button>
        </div>
      </section>

      {passwordDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePasswordDialog();
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            className="my-auto w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="change-password-title"
                  className="font-display text-xl font-bold tracking-tight text-foreground"
                >
                  Change password
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Enter your current password to set a new one.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close change password dialog"
                disabled={savingPassword}
                onClick={closePasswordDialog}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-secondary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {passwordError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
              >
                {passwordError}
              </div>
            )}

            {passwordMessage && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {passwordMessage}
              </div>
            )}

            <form noValidate onSubmit={handlePasswordChange} className="mt-6 space-y-4">
              <PasswordInput
                inputRef={currentPasswordRef}
                id="currentPassword"
                label="Current password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
              />
              <PasswordInput
                id="newPassword"
                label="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
              />
              <PasswordInput
                id="confirmPassword"
                label="Confirm new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
              />
              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={savingPassword}
                  onClick={closePasswordDialog}
                  className="min-h-11 rounded-full border border-border px-5 text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
