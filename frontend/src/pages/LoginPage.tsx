import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AuthLayout } from '../components/AuthLayout';
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sessionExpired = searchParams.get('expired') === 'true';
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/events';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage('Please enter your email address');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password');
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      showToast('Successfully logged in!', 'success');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your event reservations."
      footerPrompt={{
        text: "Don't have an account?",
        linkText: "Create an account",
        linkTo: "/register",
      }}
    >
      {/* Brand Eyebrow (for test and clarity) */}
      <div className="eyebrow eyebrow-dot mb-5 text-accent">Sign in to EventFlow</div>

      {sessionExpired && (
        <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 sm:text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Your session has expired. Please log in again to continue.</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm transition-colors placeholder:text-ink/30 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
              Password
            </label>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 pr-11 text-sm text-ink shadow-sm transition-colors placeholder:text-ink/30 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/35 transition-colors hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 px-4 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white/60 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
          Demo credentials
        </p>
        <div className="mt-2 space-y-1 font-mono text-[11px] text-ink/60">
          <p>organizer@eventflow.com &middot; Password123!</p>
          <p>user@eventflow.com &middot; Password123!</p>
        </div>
      </div>
    </AuthLayout>
  );
};
