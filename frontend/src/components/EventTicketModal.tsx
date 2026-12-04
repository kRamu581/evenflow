import React from 'react';
import { BookingResponse, EventResponse } from '../types';
import { CheckCircle2, Info, Printer, Share2, X } from 'lucide-react';

interface EventTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingResponse | null;
  event: EventResponse | null;
  attendeeName?: string;
}

export const EventTicketModal: React.FC<EventTicketModalProps> = ({
  isOpen,
  onClose,
  booking,
  event,
  attendeeName,
}) => {
  if (!isOpen || !booking) return null;

  const eventTitle = booking.eventTitle || event?.title || 'Event Reservation';
  const startTime = event?.startTime || booking.eventStartTime || new Date().toISOString();
  const dateObj = new Date(startTime);

  const dayMonth = dateObj.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = dateObj.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const finalAttendee = attendeeName || booking.userName || 'Registered Attendee';

  const verificationUrl = `https://eventflow.app/verify/${booking.bookingReference}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=4&data=${encodeURIComponent(
    verificationUrl
  )}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Event Ticket"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/70 p-3 backdrop-blur-sm sm:p-4"
    >
      <div className="relative mx-auto flex max-h-[96vh] w-full max-w-[400px] animate-scale-up flex-col">
        {/* Modal Top Bar */}
        <div className="flex shrink-0 items-center justify-between px-1 pb-3 text-cream">
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/15 text-cream transition-colors hover:bg-cream/25"
            aria-label="Close ticket modal"
          >
            <X className="h-4 w-4" />
          </button>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/80">
            Digital Event Pass
          </span>
          <div className="w-8" />
        </div>

        {/* Ticket */}
        <div className="overflow-y-auto overflow-x-hidden rounded-[1.75rem] border border-ink/10 bg-cream-50 shadow-lift">
          {/* Ticket Header */}
          <div className="relative overflow-hidden bg-ink px-6 pb-6 pt-5 text-cream">
            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-accent/25 blur-3xl" />
            <div className="relative flex items-center justify-between">
              <img
                src="/eventflow-logo.png"
                alt="EventFlow"
                className="h-5 w-auto object-contain brightness-0 invert"
              />
              <span className="font-display text-2xl italic tracking-tight text-cream/90">
                Ticket
              </span>
            </div>

            <div className="relative mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cream/40">
                  Admit
                </p>
                <p className="mt-1 font-display text-5xl leading-none text-cream">
                  {String(booking.quantity).padStart(2, '0')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/40">
                  Date
                </p>
                <p className="mt-1 text-xs font-semibold text-cream">{dayMonth}</p>
                <p className="font-mono text-[10px] text-cream/50">{timeStr}</p>
              </div>
            </div>
          </div>

          {/* Perforation */}
          <div className="relative">
            <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-ink" />
            <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-ink" />
            <div className="border-t border-dashed border-ink/20" />
          </div>

          {/* Ticket Body */}
          <div className="space-y-4 px-6 py-5">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35">
                Event
              </div>
              <div className="mt-1 font-display text-2xl leading-tight tracking-tight text-ink">
                {eventTitle}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35">
                  Attendee
                </div>
                <div className="mt-1 text-xs font-semibold text-ink">{finalAttendee}</div>
              </div>
              <div>
                <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35">
                  Category
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink">
                  Standard
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    CONFIRMED
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white p-3">
              <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35">
                <span>Reference code</span>
                <span>Verified</span>
              </div>
              <div className="mt-1 select-all truncate font-mono text-xs font-semibold text-ink">
                {booking.bookingReference}
              </div>
            </div>
          </div>

          {/* QR */}
          <div className="flex flex-col items-center px-6 pb-4">
            <div className="rounded-2xl border border-ink/10 bg-white p-3 shadow-sm">
              <img
                src={qrCodeUrl}
                alt={`QR code for ${booking.bookingReference}`}
                className="h-40 w-40 object-contain"
                loading="eager"
              />
            </div>

            <div className="mt-3 flex w-full items-center justify-between px-2 text-ink/35">
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator
                      .share({
                        title: eventTitle,
                        text: `My ticket for ${eventTitle} (Ref: ${booking.bookingReference})`,
                        url: verificationUrl,
                      })
                      .catch(() => {});
                  }
                }}
                className="rounded-full p-1.5 transition-colors hover:bg-white hover:text-ink"
                aria-label="Share ticket"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em]">
                Scan at entrance
              </span>
              <span
                className="rounded-full p-1.5"
                title="Cryptographically verified admission"
              >
                <Info className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-ink/10 px-6 pb-5 pt-4">
            <p className="text-center text-[10px] leading-relaxed text-ink/40">
              Issued securely by EventFlow with PostgreSQL atomic seat confirmation.
            </p>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={handlePrint}
                type="button"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink py-2.5 px-3 text-xs font-semibold text-cream transition-colors hover:bg-ink-700"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Pass</span>
              </button>
              <button
                onClick={onClose}
                type="button"
                className="rounded-full border border-ink/10 bg-white px-4 py-2.5 text-xs font-semibold text-ink/60 transition-colors hover:bg-cream-100"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
