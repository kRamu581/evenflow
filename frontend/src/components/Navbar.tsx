import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  authOnly?: boolean;
  organizerOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/events', label: 'Browse Events' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/bookings', label: 'My Bookings', authOnly: true },
  { to: '/organizer', label: 'Organizer Portal', organizerOnly: true },
];

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isOrganizer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'EF';

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.authOnly && !isAuthenticated) return false;
    if (item.organizerOnly && !isOrganizer) return false;
    return true;
  });

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/events');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-ink/10 bg-cream/85 backdrop-blur-xl">
      <div className="container-page">
        <div className="flex h-[74px] items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="EventFlow home">
            <img src="/eventflow-logo.png" alt="EventFlow" className="h-7 w-auto object-contain" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white/60 p-1 lg:flex">
            {visibleItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                  isActive(item.to)
                    ? 'bg-ink text-cream shadow-sm'
                    : 'text-ink/60 hover:bg-white hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[11px] font-bold tracking-wide text-cream">
                    {initials}
                  </div>
                  <div className="hidden leading-tight xl:block">
                    <p className="text-xs font-semibold text-ink">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-ink/45">
                      {isOrganizer ? 'Organizer' : 'Member'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="rounded-full p-2 text-ink/45 transition-colors hover:bg-white hover:text-ink"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>

                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-accent-700"
                >
                  Find Events
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2 text-[13px] font-semibold text-ink/60 transition-colors hover:text-ink"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700"
                >
                  Join EventFlow
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-full border border-ink/10 bg-white/70 p-2.5 text-ink transition-colors hover:bg-white"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-ink/10 bg-cream px-5 pb-6 pt-4 md:hidden">
          <div className="space-y-1">
            {visibleItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive(item.to) ? 'bg-ink text-cream' : 'text-ink/70 hover:bg-white'
                }`}
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-ink/10 pt-4">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-ink/60 transition-colors hover:bg-white"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user?.email})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-ink/15 py-2.5 text-center text-xs font-semibold text-ink"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-accent py-2.5 text-center text-xs font-semibold text-white"
                >
                  Join EventFlow
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
