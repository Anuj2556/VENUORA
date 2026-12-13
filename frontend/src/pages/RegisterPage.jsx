import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-brand-navy-200 bg-white p-7 shadow-lg sm:p-8">
        <div className="text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-coral-50 text-sm font-bold text-brand-coral-700">V.</span>
          <h1 className="text-2xl font-bold tracking-tight text-brand-navy">Create your account</h1>
          <p className="mt-1.5 text-sm text-brand-navy-600">Find your next favourite night out.</p>
        </div>

        {error && <div role="alert" className="mt-5 rounded-xl border border-brand-coral-200 bg-brand-coral-50 px-4 py-3 text-sm text-brand-coral-700">{error}</div>}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-brand-navy-700">Full Name</label>
            <div className="relative mt-1.5">
              <User aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy-400" />
              <input id="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" className="w-full rounded-xl border border-brand-navy-200 py-2.5 pl-10 pr-3 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20" />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-brand-navy-700">Email</label>
            <div className="relative mt-1.5">
              <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy-400" />
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-brand-navy-200 py-2.5 pl-10 pr-3 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20" />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-brand-navy-700">Password</label>
            <div className="relative mt-1.5">
              <Lock aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy-400" />
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="w-full rounded-xl border border-brand-navy-200 py-2.5 pl-10 pr-12 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-brand-navy-500 hover:bg-brand-navy-50 hover:text-brand-navy-800">
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-brand-navy-500">Use at least 6 characters.</p>
          </div>

          <button type="submit" disabled={submitting} className="w-full rounded-xl bg-brand-coral-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600 disabled:opacity-60">{submitting ? 'Creating account...' : 'Create Account'}</button>
        </form>

        <p className="mt-6 text-center text-sm text-brand-navy-600">Already have an account?{' '}<Link to="/login" className="font-semibold text-brand-coral-600 hover:text-brand-coral-700">Sign in</Link></p>
      </div>
    </div>
  );
}
