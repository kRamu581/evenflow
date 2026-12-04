import React from 'react';
import { Link } from 'react-router-dom';
import { EVENT_IMAGES } from '../utils/eventImages';
import { Lock, RefreshCw, ShieldCheck, Zap } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footerPrompt?: {
    text: string;
    linkText: string;
    linkTo: string;
  };
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  footerPrompt,
}) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft lg:grid-cols-12">
        {/* Left Visual Panel (Desktop Only) */}
        <div className="relative hidden overflow-hidden bg-ink p-10 text-cream lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <img
            src={EVENT_IMAGES.lightTunnel}
            alt="Event venue"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink" />
          <div className="pointer-events-none absolute -left-16 top-1/3 h-64 w-64 rounded-full bg-accent/25 blur-[90px]" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center" aria-label="EventFlow home">
              <img
                src="/eventflow-logo.png"
                alt="EventFlow"
                className="h-8 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <div className="mt-12 space-y-5">
              <div className="eyebrow eyebrow-dot text-accent">Transaction-Safe Platform</div>
              <h2 className="font-display text-4xl leading-[1.05] text-cream">
                Guaranteed seat reservations at scale.
              </h2>
              <p className="text-sm leading-relaxed text-cream/60">
                Experience fairness and reliability with row-level locks, automatic hold
                release, and duplicate-proof confirmations.
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-cream/10 pt-8 text-xs text-cream/70">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Zero overselling even under high concurrency</span>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>Automatic 2-minute seat hold release</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                <span>Full cryptographic idempotency protection</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Real-time PostgreSQL seat synchronization</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 border-t border-cream/10 pt-6 text-[11px] uppercase tracking-[0.18em] text-cream/35">
            Discover &bull; Connect &bull; Experience
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center bg-cream-50 p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            {/* Mobile Brand Header */}
            <div className="mb-7 text-center lg:hidden">
              <Link to="/" className="inline-flex items-center" aria-label="EventFlow home">
                <img
                  src="/eventflow-logo.png"
                  alt="EventFlow"
                  className="mx-auto h-8 w-auto object-contain"
                />
              </Link>
            </div>

            {/* Form Title & Subtitle */}
            <div className="mb-7">
              <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm leading-relaxed text-ink/55">{subtitle}</p>
              )}
            </div>

            {/* Form Content */}
            {children}

            {/* Footer Prompt */}
            {footerPrompt && (
              <div className="mt-8 border-t border-ink/10 pt-6 text-center">
                <p className="text-sm text-ink/55">
                  {footerPrompt.text}{' '}
                  <Link
                    to={footerPrompt.linkTo}
                    className="font-semibold text-ink underline decoration-accent/40 decoration-2 underline-offset-4 transition-colors hover:text-accent"
                  >
                    {footerPrompt.linkText}
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
