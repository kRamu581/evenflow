import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookingResponse, EventResponse, HoldResponse } from '../types';
import { bookingService, eventService, holdService, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventTicketModal } from '../components/EventTicketModal';
import { getEventImageUrl } from '../utils/eventImages';
import {
  AlertCircle,
  ArrowUpRight,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  QrCode,
  RefreshCw,
  Ticket,
  XCircle,
} from 'lucide-react';

export const MyBookingsPage: React.FC = () => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [holds, setHolds] = useState<HoldResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Cancellation modal state
  const [selectedBooking, setSelectedBooking] = useState<BookingResponse | null>(null);
  const [selectedHold, setSelectedHold] = useState<HoldResponse | null>(null);
  const [ticketBooking, setTicketBooking] = useState<BookingResponse | null>(null);
  const [ticketEvent, setTicketEvent] = useState<EventResponse | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReleasingHold, setIsReleasingHold] = useState(false);

  const fetchReservations = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [bookingData, holdData] = await Promise.all([
        bookingService.getMyBookings(),
        holdService.getMyHolds(),
      ]);
      setBookings(bookingData);
      setHolds(holdData);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  // Keep the countdown of active holds live.
  useEffect(() => {
    if (!holds.some((hold) => hold.status === 'ACTIVE')) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [holds]);

  // A confirmed hold is already shown below as a booking, so only show the
  // holds that are still actionable or that ended without becoming a booking.
  const visibleHolds = holds.filter((hold) => hold.status !== 'CONFIRMED');

  const confirmedBookings = bookings.filter((booking) => booking.status === 'CONFIRMED');
  const confirmedSeats = confirmedBookings.reduce((sum, booking) => sum + booking.quantity, 0);
  const activeHolds = visibleHolds.filter((hold) => hold.status === 'ACTIVE');

  const getRemainingSeconds = (hold: HoldResponse) => {
    if (hold.status !== 'ACTIVE') return 0;
    return Math.max(0, Math.floor((new Date(hold.expiresAt).getTime() - now) / 1000));
  };

  const formatRemaining = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    setIsCancelling(true);
    try {
      await bookingService.cancelBooking(selectedBooking.bookingReference);
      showToast('Booking cancelled. Seats returned to public availability.', 'info');
      setSelectedBooking(null);
      await fetchReservations();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReleaseHold = async () => {
    if (!selectedHold) return;

    setIsReleasingHold(true);
    try {
      await holdService.cancelHold(selectedHold.holdReference);
      showToast('Hold released. Seats returned to public availability.', 'info');
      setSelectedHold(null);
      await fetchReservations();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsReleasingHold(false);
    }
  };

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const openTicket = async (booking: BookingResponse) => {
    setTicketBooking(booking);
    setTicketEvent(null);
    try {
      const event = await eventService.getEventById(booking.eventId);
      setTicketEvent(event);
    } catch {
      // The ticket still renders from booking data if the event lookup fails.
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream pb-20">
      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-cream-100/70">
        <div className="pointer-events-none absolute inset-0 bg-grid-ink opacity-40" />
        <div className="container-page relative py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="eyebrow eyebrow-dot text-accent">Reservations</div>
              <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-ink sm:text-6xl">
                My Bookings
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-base">
                Review your confirmed event tickets, access your digital passes, and manage
                reservations.
              </p>
            </div>

            <Link
              to="/events"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-ink px-5 py-3 text-xs font-semibold text-cream transition-colors hover:bg-ink-700 md:self-auto"
            >
              <span>Explore More Events</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container-page py-10 sm:py-12">
        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
            <p className="text-sm font-medium text-ink/45">Loading your reservations...</p>
          </div>
        )}

        {/* Error */}
        {!isLoading && errorMessage && (
          <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-accent">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-ink">
              Failed to load reservations
            </h3>
            <p className="mb-6 mt-1 text-sm leading-relaxed text-ink/60">{errorMessage}</p>
            <button
              onClick={fetchReservations}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-ink-700"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {/* Stats */}
        {!isLoading && !errorMessage && (
          <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                Confirmed bookings
              </p>
              <p className="mt-1.5 font-display text-4xl text-ink">{confirmedBookings.length}</p>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                Seats secured
              </p>
              <p className="mt-1.5 font-display text-4xl text-emerald-600">{confirmedSeats}</p>
            </div>
            <div className="col-span-2 rounded-3xl border border-ink/10 bg-white p-5 shadow-sm sm:col-span-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                Active holds
              </p>
              <p className="mt-1.5 font-display text-4xl text-amber-500">{activeHolds.length}</p>
            </div>
          </div>
        )}

        {/* Active / Recent Holds */}
        {!isLoading && !errorMessage && visibleHolds.length > 0 && (
          <div className="mb-10">
            <div className="mb-5">
              <h2 className="font-display text-3xl tracking-tight text-ink">Seat Holds</h2>
              <p className="mt-1 text-sm text-ink/55">
                Holds are temporary. Complete the booking before the timer runs out, or release
                the seats early.
              </p>
            </div>

            <div className="space-y-3">
              {visibleHolds.map((hold) => {
                const isActive = hold.status === 'ACTIVE';
                const isExpired = hold.status === 'EXPIRED';
                const remainingSeconds = getRemainingSeconds(hold);

                return (
                  <div
                    key={hold.id}
                    className={`flex flex-col justify-between gap-5 rounded-3xl border p-5 shadow-sm sm:p-6 md:flex-row md:items-center ${
                      isActive
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-ink/10 bg-white'
                    }`}
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.1em] ${
                            isActive
                              ? 'border-amber-300 bg-amber-100 text-amber-800'
                              : isExpired
                                ? 'border-ink/10 bg-cream-100 text-ink/50'
                                : 'border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          {isActive ? 'ON HOLD' : hold.status}
                        </span>
                        <span className="font-mono text-[11px] text-ink/40">
                          Ref:{' '}
                          <span className="font-bold text-ink/75">{hold.holdReference}</span>
                        </span>
                      </div>

                      <h3 className="truncate font-display text-2xl leading-snug tracking-tight text-ink">
                        {hold.eventTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-ink/55">
                        <div className="flex items-center gap-1.5">
                          <Ticket className="h-4 w-4 text-accent" />
                          <span className="font-semibold text-ink">
                            {hold.quantity} Seat{hold.quantity > 1 ? 's' : ''}
                          </span>
                        </div>
                        {isActive ? (
                          <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                            <Clock className="h-4 w-4" />
                            <span>
                              {remainingSeconds > 0
                                ? `Expires in ${formatRemaining(remainingSeconds)}`
                                : 'Expiring now...'}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-ink/35">
                            <Clock className="h-4 w-4" />
                            <span>{formatDate(hold.expiresAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4 md:border-t-0 md:pt-0">
                      {isActive && (
                        <>
                          <Link
                            to={`/events/${hold.eventId}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-accent" />
                            <span>Complete Booking</span>
                          </Link>
                          <button
                            onClick={() => setSelectedHold(hold)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink/65 transition-colors hover:bg-cream-50"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>Release Seats</span>
                          </button>
                        </>
                      )}
                      {!isActive && (
                        <Link
                          to={`/events/${hold.eventId}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink/55 transition-colors hover:bg-cream-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>View Event</span>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !errorMessage && bookings.length === 0 && visibleHolds.length === 0 && (
          <div className="mx-auto max-w-lg rounded-3xl border border-ink/10 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-100 text-ink/40">
              <Ticket className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-ink">No Bookings Yet</h3>
            <p className="mx-auto mb-6 mt-1.5 max-w-sm text-sm leading-relaxed text-ink/60">
              You haven't reserved any event tickets yet. Explore upcoming summits, conferences,
              and workshops to secure your seats.
            </p>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-ink-700"
            >
              Discover Events
            </Link>
          </div>
        )}

        {/* Bookings List */}
        {!isLoading && !errorMessage && bookings.length > 0 && (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-3xl tracking-tight text-ink">Confirmed Tickets</h2>
              <p className="mt-1 text-sm text-ink/55">
                Your digital passes are ready. Present the QR code at the entrance.
              </p>
            </div>

            <div className="space-y-4">
              {bookings.map((booking) => {
                const isConfirmed = booking.status === 'CONFIRMED';

                return (
                  <article
                    key={booking.id}
                    className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-soft"
                  >
                    <div className="flex flex-col sm:flex-row">
                      {/* Image / status rail */}
                      <div className="relative h-36 shrink-0 sm:h-auto sm:w-44">
                        <img
                          src={getEventImageUrl(booking.eventTitle, booking.eventId)}
                          alt={booking.eventTitle}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
                        <span
                          className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.1em] shadow-sm ${
                            isConfirmed
                              ? 'bg-emerald-500 text-white'
                              : 'bg-ink/70 text-cream/80 backdrop-blur'
                          }`}
                        >
                          {isConfirmed ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              CONFIRMED
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              CANCELLED
                            </>
                          )}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-[11px] text-ink/40">
                              Ref:{' '}
                              <span className="font-bold text-ink/75">
                                {booking.bookingReference}
                              </span>
                            </span>
                            <span className="text-ink/15">|</span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink/55">
                              <Ticket className="h-3.5 w-3.5 text-accent" />
                              {booking.quantity} Seat{booking.quantity > 1 ? 's' : ''}
                            </span>
                          </div>

                          <h3 className="mt-2 font-display text-2xl leading-tight tracking-tight text-ink">
                            {booking.eventTitle}
                          </h3>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink/55">
                            {booking.eventStartTime && (
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-ink/30" />
                                {formatDate(booking.eventStartTime)}
                              </span>
                            )}
                            {booking.eventVenue && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-ink/30" />
                                <span className="max-w-xs truncate">{booking.eventVenue}</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 text-ink/35">
                              <Clock className="h-4 w-4" />
                              Booked {formatDate(booking.createdAt)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                          {isConfirmed && (
                            <button
                              onClick={() => openTicket(booking)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700"
                            >
                              <QrCode className="h-3.5 w-3.5 text-accent" />
                              <span>View Ticket</span>
                            </button>
                          )}

                          <Link
                            to={`/events/${booking.eventId}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink/55 transition-colors hover:bg-cream-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>View Event</span>
                          </Link>

                          {isConfirmed && (
                            <button
                              onClick={() => setSelectedBooking(booking)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>Cancel Booking</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Booking Cancellation Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!selectedBooking}
        title="Cancel This Booking?"
        message={`Are you sure you want to cancel booking ${selectedBooking?.bookingReference}? This will permanently release ${selectedBooking?.quantity} seat(s) back into public inventory.`}
        confirmText="Yes, Cancel Booking"
        cancelText="Keep My Booking"
        isDangerous={true}
        isLoading={isCancelling}
        onConfirm={handleCancelBooking}
        onCancel={() => setSelectedBooking(null)}
      />

      {/* Hold Release Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!selectedHold}
        title="Release This Hold?"
        message={`Release the ${selectedHold?.quantity} seat(s) currently held for ${selectedHold?.eventTitle}? They will return to public availability immediately.`}
        confirmText="Yes, Release Seats"
        cancelText="Keep Hold"
        isDangerous={true}
        isLoading={isReleasingHold}
        onConfirm={handleReleaseHold}
        onCancel={() => setSelectedHold(null)}
      />

      {/* Digital Event Ticket Pass (Apple Wallet Style Modal) */}
      <EventTicketModal
        isOpen={!!ticketBooking}
        onClose={() => {
          setTicketBooking(null);
          setTicketEvent(null);
        }}
        booking={ticketBooking}
        event={ticketEvent}
        attendeeName={
          ticketBooking?.userName ||
          (user ? `${user.firstName} ${user.lastName}` : undefined)
        }
      />
    </div>
  );
};
