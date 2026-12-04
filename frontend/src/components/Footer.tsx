import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();
  const hideOrganizerLink = pathname === '/register';

  return (
    <footer className="bg-ink text-cream/65">
      <div className="container-page">
        <div className="grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
          {/* Brand & CTA */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2" aria-label="EventFlow home">
              <img
                src="/eventflow-logo.png"
                alt="EventFlow"
                className="h-7 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <p className="mt-7 max-w-md font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
              Great events start with a great seat.
            </p>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/55">
              A concurrency-safe reservation platform with real-time availability, automatic
              hold expiry, and guaranteed seat integrity.
            </p>

            <Link
              to="/events"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Explore events
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/90">
                Events
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/events" className="transition-colors hover:text-cream">
                    Browse Events
                  </Link>
                </li>
                <li>
                  <Link to="/calendar" className="transition-colors hover:text-cream">
                    Calendar
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="transition-colors hover:text-cream">
                    Summits &amp; Keynotes
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="transition-colors hover:text-cream">
                    Technical Workshops
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/90">
                Platform
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/login" className="transition-colors hover:text-cream">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition-colors hover:text-cream">
                    Create Account
                  </Link>
                </li>
                {!hideOrganizerLink && (
                  <li>
                    <Link to="/organizer" className="transition-colors hover:text-cream">
                      Organizer Portal
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/bookings" className="transition-colors hover:text-cream">
                    My Reservations
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/90">
                Guarantees
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Zero overselling (G1)</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Automatic hold expiry (G2)</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Idempotent confirmation (G3)</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Server-side ownership (G4)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-cream/10 py-6 text-[11px] text-cream/40 sm:flex-row sm:items-center">
          <div>
            &copy; {new Date().getFullYear()} EventFlow. Snovasys Fresher Hiring Challenge.
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>PostgreSQL &amp; Spring Boot</span>
            <span className="text-cream/20">•</span>
            <span>React 19 &amp; Vite</span>
            <span className="text-cream/20">•</span>
            <span>Hyderabad, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
