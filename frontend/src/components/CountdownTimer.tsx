import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

interface CountdownTimerProps {
  expiresAt: string;
  onExpired?: () => void;
  initialTotalSeconds?: number;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  expiresAt,
  onExpired,
  initialTotalSeconds = 120,
}) => {
  const calculateRemaining = (): number => {
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  };

  const [remaining, setRemaining] = useState<number>(calculateRemaining);

  useEffect(() => {
    // Immediate initial check
    const current = calculateRemaining();
    setRemaining(current);
    if (current <= 0) {
      onExpired?.();
      return;
    }

    const interval = setInterval(() => {
      const secondsLeft = calculateRemaining();
      setRemaining(secondsLeft);
      if (secondsLeft <= 0) {
        clearInterval(interval);
        onExpired?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpired]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const percentage = Math.min(100, Math.max(0, (remaining / initialTotalSeconds) * 100));

  const isLow = remaining > 0 && remaining <= 30;
  const isExpired = remaining <= 0;

  let containerClasses = 'border-accent/20 bg-accent-50/70 text-ink';
  let barColor = 'bg-accent';
  let iconColor = 'text-accent';

  if (isExpired) {
    containerClasses = 'border-rose-200 bg-rose-50 text-rose-950';
    barColor = 'bg-rose-600';
    iconColor = 'text-rose-600';
  } else if (isLow) {
    containerClasses = 'border-amber-200 bg-amber-50 text-amber-950 animate-pulse';
    barColor = 'bg-amber-500';
    iconColor = 'text-amber-600';
  }

  return (
    <div className={`rounded-2xl border p-4 shadow-sm transition-all ${containerClasses}`}>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isExpired ? (
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          ) : (
            <Clock className={`h-5 w-5 shrink-0 ${iconColor}`} />
          )}
          <span className="text-sm font-semibold">
            {isExpired ? 'Hold Expired' : 'Temporary Seat Hold Reserved'}
          </span>
        </div>
        <span className="font-mono text-xl font-bold tabular-nums">{formattedTime}</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed opacity-70">
        {isExpired
          ? 'Your reservation has expired and the seats were returned to public availability.'
          : 'Complete your booking confirmation before the timer reaches zero to secure your seats.'}
      </p>
    </div>
  );
};
