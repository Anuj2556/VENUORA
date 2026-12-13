import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Mail, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';
import { formatEventDate } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';

function PasswordField({ id, label, value, onChange, visible, onToggle, autoComplete, inputRef }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-brand-navy-700">{label}</label>
      <div className="relative mt-1.5">
        <input ref={inputRef} id={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} className="w-full rounded-xl border border-brand-navy-200 px-3 py-2.5 pr-12 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20" />
        <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={onToggle} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-brand-navy-500 hover:bg-brand-navy-50 hover:text-brand-navy-800">
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const dialogRef = useRef(null);
  const currentPasswordRef = useRef(null);
  const triggerRef = useRef(null);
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
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const controls = [...dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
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

  function setFieldVisibility(field) {
    setVisible((current) => ({ ...current, [field]: !current[field] }));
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
      const result = await apiRequest('/auth/change-password', { method: 'PATCH', body: { currentPassword, newPassword } });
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
      <section className="rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-navy-900 text-brand-coral-300 shadow-sm"><User className="h-7 w-7" aria-hidden="true" /></div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-2xl font-bold tracking-tight text-brand-navy">{user.name}</h1><StatusBadge variant="available"><span className="capitalize">{user.role}</span></StatusBadge></div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-navy-600"><Mail className="h-4 w-4 text-brand-coral-600" aria-hidden="true" />{user.email}</p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 border-t border-brand-navy-100 pt-5 text-sm text-brand-navy-600 sm:grid-cols-2">
          <p><span className="font-semibold text-brand-navy">Account role:</span> <span className="capitalize">{user.role}</span></p>
          {user.createdAt && <p><span className="font-semibold text-brand-navy">Member since:</span> {formatEventDate(user.createdAt)}</p>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {!isAdmin && <Link to="/my-bookings" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-coral-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600"><Ticket className="h-4 w-4" aria-hidden="true" />My Bookings</Link>}
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-navy-200 px-4 py-2.5 text-sm font-medium text-brand-navy-700 hover:bg-brand-navy-50">Browse Events</Link>
          {isAdmin && <Link to="/admin" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-coral-200 bg-brand-coral-50 px-4 py-2.5 text-sm font-semibold text-brand-coral-700 hover:bg-brand-coral-100"><ShieldCheck className="h-4 w-4" aria-hidden="true" />Admin Dashboard</Link>}
          <button ref={triggerRef} type="button" onClick={openPasswordDialog} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-navy-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy-700 hover:bg-brand-navy-50"><KeyRound className="h-4 w-4" aria-hidden="true" />Change password</button>
        </div>
      </section>

      {passwordDialogOpen && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand-navy-900/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closePasswordDialog(); }}>
        <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="change-password-title" className="my-auto w-full max-w-lg rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-coral-50 text-brand-coral-700"><KeyRound className="h-5 w-5" aria-hidden="true" /></span><div><h2 id="change-password-title" className="text-xl font-bold tracking-tight text-brand-navy-900">Change password</h2><p className="mt-1 text-sm text-brand-navy-600">Enter your current password to set a new one.</p></div></div>
            <button type="button" aria-label="Close change password dialog" disabled={savingPassword} onClick={closePasswordDialog} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand-navy-500 hover:bg-brand-navy-50 disabled:opacity-50"><X className="h-5 w-5" aria-hidden="true" /></button>
          </div>
          {passwordError && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{passwordError}</div>}
          {passwordMessage && <div role="status" className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />{passwordMessage}</div>}
          <form noValidate onSubmit={handlePasswordChange} className="mt-6 space-y-4">
            <PasswordField inputRef={currentPasswordRef} id="currentPassword" label="Current password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} visible={visible.current} onToggle={() => setFieldVisibility('current')} autoComplete="current-password" />
            <PasswordField id="newPassword" label="New password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} visible={visible.next} onToggle={() => setFieldVisibility('next')} autoComplete="new-password" />
            <PasswordField id="confirmPassword" label="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} visible={visible.confirm} onToggle={() => setFieldVisibility('confirm')} autoComplete="new-password" />
            <p className="text-xs text-brand-navy-500">Use at least 6 characters. Your password must differ from your current password.</p>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button type="button" disabled={savingPassword} onClick={closePasswordDialog} className="min-h-11 rounded-full border border-brand-navy-200 px-5 text-sm font-semibold text-brand-navy-700 hover:bg-brand-navy-50 disabled:opacity-50">Cancel</button>
              <button type="submit" disabled={savingPassword} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand-coral-600 px-5 text-sm font-semibold text-white hover:bg-brand-coral-700 disabled:opacity-60">{savingPassword ? 'Updating...' : 'Update password'}</button>
            </div>
          </form>
        </section>
      </div>}
    </div>
  );
}
