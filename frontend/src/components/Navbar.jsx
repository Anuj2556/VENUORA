import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function handleLogout() {
    setUserMenuOpen(false);
    setMenuOpen(false);
    logout();
    navigate('/login');
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex h-9 items-center gap-1.5 text-sm font-medium leading-none transition ${
      isActive ? 'text-brand-coral-500' : 'text-brand-navy-600 hover:text-brand-navy'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-brand-navy-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-3 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 md:justify-self-start">
          <img
            src="/logo.svg"
            alt="Venuora logo"
            className="h-9 w-9 rounded-xl object-contain"
          />
          <span className="text-xl font-bold tracking-tight text-brand-navy">
            Venuora<span className="text-brand-coral-500">.</span>
          </span>
        </Link>

        {isAuthenticated ? (
          <nav className="hidden md:flex md:justify-self-center items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            {!isAdmin && (
              <NavLink to="/my-bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Admin Dashboard</span>
              </NavLink>
            )}
          </nav>
        ) : (
          <div className="hidden md:block" />
        )}

        <div className="hidden md:flex md:justify-self-end items-center gap-3">
          {isAuthenticated ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-sm font-semibold text-brand-navy transition ${
                  userMenuOpen
                    ? 'border-brand-coral-500 ring-2 ring-brand-coral-500/20'
                    : 'border-brand-navy-200 hover:border-brand-coral-300'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-coral-50 text-brand-coral-600">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span>{user.name}</span>
                <ChevronDown
                  className={`h-4 w-4 text-brand-coral-500 transition-transform duration-200 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-40 mt-2 w-48 rounded-2xl border border-brand-coral-100 bg-white p-1.5 shadow-xl ring-1 ring-brand-navy/5"
                >
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-brand-navy-700 transition hover:bg-brand-coral-50 hover:text-brand-coral-700"
                  >
                    <User className="h-4 w-4 text-brand-coral-500" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-brand-navy-700 hover:bg-brand-navy-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-coral-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600"
              >
                <Ticket className="h-4 w-4" />
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="md:hidden rounded-lg p-2 text-brand-navy-600 hover:bg-brand-navy-100"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-brand-navy-200 bg-white px-4 py-4 md:hidden space-y-3">
          {isAuthenticated && (
            <>
              <NavLink
                to="/"
                end
                onClick={() => setMenuOpen(false)}
                className="block py-1 text-sm font-medium text-brand-navy-700"
              >
                Events
              </NavLink>
              {!isAdmin && (
                <NavLink
                  to="/my-bookings"
                  onClick={() => setMenuOpen(false)}
                  className="block py-1 text-sm font-medium text-brand-navy-700"
                >
                  My Bookings
                </NavLink>
              )}
              <NavLink
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="block py-1 text-sm font-medium text-brand-navy-700"
              >
                Profile
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="block py-1 text-sm font-medium text-brand-coral-600"
            >
              Admin Dashboard
            </NavLink>
          )}
          <div className="border-t border-brand-navy-100 pt-3 flex items-center justify-between">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                Logout ({user.name})
              </button>
            ) : (
              <div className="flex gap-3">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-brand-navy-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-semibold text-brand-coral-600"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
