import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { EventResponse, HoldResponse, BookingResponse } from '../types';
import { eventService, holdService, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { CountdownTimer } from '../components/CountdownTimer';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventTicketModal } from '../components/EventTicketModal';
import { EVENT_IMAGES, getEventImageUrl } from '../utils/eventImages';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Building,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Timer,
  User,
} from 'lucide-react';

export const EventDetailPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Hold state
  const [quantity, setQuantity] = useState<number>(1);
  const [activeHold, setActiveHold] = useState<HoldResponse | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [holdError, setHoldError] = useState<string | null>(null);

  // Confirmation state
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingResponse | null>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);

  // Cancellation modal state
  const [showCancelHoldModal, setShowCancelHoldModal] = useState(false);
  const [isCancellingHold, setIsCancellingHold] = useState(false);

  // Idempotency key per logical confirmation attempt
  // Requirement: "Reuse the same key when retrying that same logical request. Never generate a new key merely because a network retry occurred."
  const idempotencyKeyRef = useRef<string | null>(null);

  const fetchEventDetails = useCallback(async () => {
    if (!eventId) return;
    try {
      const data = await eventService.getEventById(Number(eventId));
      setEvent(data);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchEventDetails();
  }, [fetchEventDetails]);

  // Check if user has an existing active hold for this event
  useEffect(() => {
    if (!isAuthenticated || !eventId) return;

    const checkExistingHold = async () => {
      try {
        const myHolds = await holdService.getMyHolds();
        const existing = myHolds.find(
          (h) =>
            h.eventId === Number(eventId) &&
            h.status === 'ACTIVE' &&
            new Date(h.expiresAt).getTime() > Date.now()
        );
        if (existing) {
          setActiveHold(existing);
          if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current = `confirm-${existing.holdReference}-${Date.now()}`;
          }
        }
      } catch {
        // Ignore failure on background hold check
      }
    };

    checkExistingHold();
  }, [isAuthenticated, eventId]);

  // 1. Create Hold
  const handleCreateHold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${eventId}` } });
      return;
    }

    if (!eventId || !event) return;

    if (quantity < 1 || quantity > event.inventory.availableSeats) {
      setHoldError(`Please choose between 1 and ${event.inventory.availableSeats} seats.`);
      return;
    }

    setIsHolding(true);
    setHoldError(null);
    setConfirmationError(null);

    try {
      const hold = await holdService.createHold(Number(eventId), { quantity });
      setActiveHold(hold);
      // Generate a new idempotency key for this new hold
      idempotencyKeyRef.current = `confirm-${hold.holdReference}-${Date.now()}`;
      showToast(`Reserved ${hold.quantity} seat(s) for 2 minutes!`, 'success');
      // Refresh event inventory availability
      await fetchEventDetails();
    } catch (err) {
      const msg = getErrorMessage(err);
      setHoldError(msg);
      showToast(msg, 'error');
      // Refresh inventory in case seats were taken
      await fetchEventDetails();
    } finally {
      setIsHolding(false);
    }
  };

  // 2. Confirm Hold into Booking (Idempotent)
  const handleConfirmHold = async () => {
    if (!activeHold) return;

    setIsConfirming(true);
    setConfirmationError(null);

    // Ensure idempotency key exists
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `confirm-${activeHold.holdReference}-${Date.now()}`;
    }

    const currentKey = idempotencyKeyRef.current;

    try {
      const booking = await holdService.confirmHold(activeHold.holdReference, currentKey);
      setConfirmedBooking(booking);
      setActiveHold(null);
      showToast('Booking successfully confirmed! Digital ticket issued.', 'success');
      await fetchEventDetails();
    } catch (err) {
      const msg = getErrorMessage(err);
      setConfirmationError(msg);
      showToast(msg, 'error');
      // Note: We deliberately DO NOT reset idempotencyKeyRef.current here,
      // so if the user retries, it reuses the exact same key!
    } finally {
      setIsConfirming(false);
    }
  };

  // 3. Cancel Active Hold
  const handleCancelHold = async () => {
    if (!activeHold) return;
    setIsCancellingHold(true);
    try {
      await holdService.cancelHold(activeHold.holdReference);
      setActiveHold(null);
      setShowCancelHoldModal(false);
      showToast('Seat hold released successfully.', 'info');
      await fetchEventDetails();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsCancellingHold(false);
    }
  };

  const handleHoldExpired = useCallback(() => {
    if (activeHold) {
      showToast('Your seat hold has expired and seats were released.', 'warning');
      setActiveHold(null);
      fetchEventDetails();
    }
  }, [activeHold, fetchEventDetails, showToast]);

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-cream">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="text-sm font-medium text-ink/50">Loading event details...</p>
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto my-16 max-w-xl rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-accent">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-ink">Event Not Found</h2>
        <p className="mb-6 mt-2 text-sm leading-relaxed text-ink/60">
          {loadError || 'The requested event could not be found.'}
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-ink-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event Catalog
        </Link>
      </div>
    );
  }

  const isSoldOut = event.inventory.availableSeats <= 0;
  const eventImage = getEventImageUrl(event.title, event.id);
  const maxSeats = Math.min(10, event.inventory.availableSeats);
  const capacity = event.inventory.capacity;
  const available = event.inventory.availableSeats;
  const reservedPercent = capacity > 0 ? ((capacity - available) / capacity) * 100 : 0;

  const updateQuantity = (next: number) => {
    setQuantity(Math.min(Math.max(1, next), Math.max(1, maxSeats)));
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream pb-20">
      {/* Breadcrumb */}
      <div className="container-page pt-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/50 transition-colors hover:text-ink sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event Catalog
        </Link>
      </div>

      {/* Cinematic Hero */}
      <div className="container-page mt-4">
        <div className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-ink">
          <img
            src={eventImage}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />

          <div className="relative flex min-h-[430px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                Live Event
              </span>
              <span className="rounded-full border border-cream/20 bg-cream/10 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur">
                Event #{event.id}
              </span>
              <AvailabilityBadge inventory={event.inventory} />
            </div>

            <h1 className="mt-5 max-w-4xl font-display text-4xl leading-[1.02] tracking-tight text-cream sm:text-6xl">
              {event.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-cream/75 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-ink/30 px-3 py-1.5 backdrop-blur">
                <Calendar className="h-4 w-4 text-accent" />
                {formatDate(event.startTime)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-ink/30 px-3 py-1.5 backdrop-blur">
                <MapPin className="h-4 w-4 text-cream/50" />
                {event.venue}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-ink/30 px-3 py-1.5 backdrop-blur">
                <User className="h-4 w-4 text-cream/50" />
                {event.organizer?.firstName} {event.organizer?.lastName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="container-page mt-10 sm:mt-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            {/* About */}
            <section className="rounded-3xl border border-ink/10 bg-white p-7 shadow-sm sm:p-9">
              <div className="eyebrow eyebrow-dot text-accent">About the event</div>
              <h2 className="mt-3 font-display text-3xl tracking-tight text-ink">
                The experience
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink/60 sm:text-base">
                {event.description}
              </p>
            </section>

            {/* Details */}
            <section className="rounded-3xl border border-ink/10 bg-white p-7 shadow-sm sm:p-9">
              <h3 className="font-display text-2xl tracking-tight text-ink">
                Additional Information
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-6 text-sm sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">
                    <User className="h-3.5 w-3.5 text-ink/30" />
                    Speakers &amp; Host
                  </div>
                  <p className="mt-2 font-semibold text-ink">
                    {event.organizer?.firstName} {event.organizer?.lastName}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/45">{event.organizer?.email}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">
                    <Clock className="h-3.5 w-3.5 text-ink/30" />
                    Schedule
                  </div>
                  <p className="mt-2 text-xs text-ink/70">Starts: {formatDate(event.startTime)}</p>
                  <p className="mt-1 text-xs text-ink/45">Ends: {formatDate(event.endTime)}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">
                    <Building className="h-3.5 w-3.5 text-ink/30" />
                    Venue
                  </div>
                  <p className="mt-2 font-semibold text-ink">{event.venue}</p>
                  <p className="mt-0.5 text-xs text-ink/45">Verified event hall</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">
                    <CreditCard className="h-3.5 w-3.5 text-ink/30" />
                    Admission Cost
                  </div>
                  <p className="mt-2 font-semibold text-emerald-600">Complimentary Entry</p>
                  <p className="mt-0.5 text-xs text-ink/45">Standard general admission</p>
                </div>
              </div>
            </section>

            {/* Gallery */}
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
                Venue &amp; Atmosphere Preview
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { src: EVENT_IMAGES.lightTunnel, alt: 'Gallery Tunnel' },
                  { src: EVENT_IMAGES.honeycombCeiling, alt: 'Gallery Ceiling' },
                  { src: EVENT_IMAGES.fiberOptics, alt: 'Gallery Fiber' },
                  { src: EVENT_IMAGES.glassFacade, alt: 'Gallery Glass' },
                ].map((image) => (
                  <div
                    key={image.alt}
                    className="overflow-hidden rounded-2xl border border-ink/10 bg-cream-100"
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Inventory */}
            <AvailabilityBadge inventory={event.inventory} detailed={true} />
          </div>

          {/* Right Column: Sticky Reservation Panel */}
          <aside className="lg:col-span-5">
            <div className="space-y-5 lg:sticky lg:top-24">
              {/* Confirmed Booking */}
              {confirmedBooking && (
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50/80 p-6 shadow-sm sm:p-7">
                  <div className="flex items-center gap-2.5 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <h3 className="font-display text-2xl tracking-tight">Booking Confirmed!</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-800">
                    Your seats are permanently secured. Your confirmation reference is ready
                    below.
                  </p>

                  <div className="mt-5 space-y-2 rounded-2xl border border-emerald-200 bg-white p-4 font-mono text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="text-ink/45">Reference</span>
                      <span className="font-bold text-emerald-700">
                        {confirmedBooking.bookingReference}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-ink/45">Seats booked</span>
                      <span className="font-bold text-ink">{confirmedBooking.quantity}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-ink/45">Attendee</span>
                      <span className="truncate text-ink">
                        {confirmedBooking.userName ||
                          `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
                          'Registered Attendee'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowTicketModal(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 px-4 text-xs font-bold text-cream shadow-sm transition-colors hover:bg-ink-700"
                    >
                      <Ticket className="h-4 w-4 text-accent" />
                      <span>View Digital Ticket Pass</span>
                    </button>

                    <Link
                      to="/bookings"
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 bg-white py-2.5 px-4 text-xs font-semibold text-ink/70 shadow-sm transition-colors hover:bg-cream-50"
                    >
                      <span>View in My Bookings &rarr;</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* Active Hold */}
              {activeHold && !confirmedBooking && (
                <div className="rounded-3xl border border-accent/25 bg-white p-6 shadow-soft sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="eyebrow eyebrow-dot text-accent">Active Seat Hold</span>
                    <span className="rounded-full border border-accent/20 bg-accent-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-700">
                      {activeHold.quantity} {activeHold.quantity === 1 ? 'Seat' : 'Seats'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <CountdownTimer expiresAt={activeHold.expiresAt} onExpired={handleHoldExpired} />
                  </div>

                  <div className="mt-4 space-y-1.5 rounded-2xl border border-ink/10 bg-cream-50 p-3.5 font-mono text-xs text-ink/50">
                    <div>
                      <span className="font-sans font-semibold text-ink/65">Hold Ref:</span>{' '}
                      <span className="text-[11px]">{activeHold.holdReference}</span>
                    </div>
                    <div>
                      <span className="font-sans font-semibold text-ink/65">
                        Idempotency Key:
                      </span>{' '}
                      <span className="block truncate text-[11px]">
                        {idempotencyKeyRef.current}
                      </span>
                    </div>
                  </div>

                  {confirmationError && (
                    <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-semibold">Confirmation Issue:</span>
                        <p className="mt-0.5">{confirmationError}</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleConfirmHold}
                      disabled={isConfirming}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 px-4 text-sm font-bold text-white shadow-[0_18px_40px_-20px_rgba(225,29,72,0.9)] transition-colors hover:bg-accent-700 disabled:opacity-50"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Confirming Booking...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Confirm &amp; Book Seats Now</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCancelHoldModal(true)}
                      disabled={isConfirming}
                      className="w-full rounded-full border border-ink/15 bg-white py-2.5 px-4 text-xs font-medium text-ink/60 shadow-sm transition-colors hover:bg-cream-50"
                    >
                      Release / Cancel Hold
                    </button>
                  </div>
                </div>
              )}

              {/* Reservation Form */}
              {!activeHold && !confirmedBooking && (
                <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
                  <div className="border-b border-ink/10 bg-cream-50 p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="eyebrow eyebrow-dot text-accent">Reservations</div>
                        <h2 className="mt-2 font-display text-3xl leading-tight tracking-tight text-ink">
                          Reserve your seats
                        </h2>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/35">
                          Admission
                        </p>
                        <p className="font-display text-2xl text-emerald-600">Free</p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                        <span>{available} of {capacity} seats available</span>
                        <span>{Math.round(reservedPercent)}% reserved</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                        <div
                          className="h-full rounded-full bg-ink transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.max(0, reservedPercent))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7">
                    {holdError && (
                      <div className="mb-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{holdError}</span>
                      </div>
                    )}

                    {isSoldOut ? (
                      <div className="rounded-2xl border border-ink/10 bg-cream-50 p-5 text-center text-sm font-medium text-ink/60">
                        This event is currently completely sold out.
                      </div>
                    ) : (
                      <form onSubmit={handleCreateHold} className="space-y-5">
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                              Number of Seats
                            </label>
                            <span className="text-[11px] text-ink/40">
                              Max {maxSeats} per reservation
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => updateQuantity(quantity - 1)}
                              disabled={quantity <= 1}
                              aria-label="Decrease seats"
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-white text-ink/60 transition-colors hover:bg-cream-50 disabled:opacity-35"
                            >
                              <Minus className="h-4 w-4" />
                            </button>

                            <input
                              type="number"
                              min={1}
                              max={maxSeats}
                              value={quantity}
                              onChange={(e) =>
                                updateQuantity(parseInt(e.target.value) || 1)
                              }
                              className="h-11 w-20 rounded-xl border border-ink/10 bg-cream-50 text-center text-lg font-bold text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
                            />

                            <button
                              type="button"
                              onClick={() => updateQuantity(quantity + 1)}
                              disabled={quantity >= maxSeats}
                              aria-label="Increase seats"
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-white text-ink/60 transition-colors hover:bg-cream-50 disabled:opacity-35"
                            >
                              <Plus className="h-4 w-4" />
                            </button>

                            <span className="ml-1 text-xs text-ink/45">
                              seat{quantity > 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isHolding || isSoldOut}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 px-4 text-sm font-bold text-cream shadow-sm transition-colors hover:bg-ink-700 disabled:opacity-50"
                        >
                          {isHolding ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Holding Seats...</span>
                            </>
                          ) : (
                            <>
                              <Ticket className="h-4 w-4 text-accent" />
                              <span>
                                Hold {quantity} Seat{quantity > 1 ? 's' : ''} &middot; 2 min
                              </span>
                            </>
                          )}
                        </button>

                        <div className="space-y-2.5 rounded-2xl border border-ink/10 bg-cream-50 p-4">
                          <div className="flex items-start gap-2.5 text-[11px] text-ink/55">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Ownership verified server-side for every hold and booking.</span>
                          </div>
                          <div className="flex items-start gap-2.5 text-[11px] text-ink/55">
                            <Timer className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span>Seats are held for 2 minutes, then released automatically.</span>
                          </div>
                          <div className="flex items-start gap-2.5 text-[11px] text-ink/55">
                            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                            <span>Idempotent confirmation prevents duplicate bookings.</span>
                          </div>
                        </div>

                        <p className="text-center text-[11px] leading-relaxed text-ink/35">
                          {isAuthenticated
                            ? 'Holding seats temporarily locks inventory. Unconfirmed holds automatically expire.'
                            : 'You will be redirected to sign in to hold seats.'}
                        </p>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* Trust footnote */}
              <div className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/60 px-4 py-3 text-[11px] text-ink/45">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Zero oversell guarantee
                </span>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1 font-semibold text-ink/60 transition-colors hover:text-accent"
                >
                  All events
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Cancel Hold Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showCancelHoldModal}
        title="Release Active Hold?"
        message="Are you sure you want to cancel this hold? The held seats will immediately become available to other attendees."
        confirmText="Release Seats"
        cancelText="Keep My Hold"
        isDangerous={true}
        isLoading={isCancellingHold}
        onConfirm={handleCancelHold}
        onCancel={() => setShowCancelHoldModal(false)}
      />

      {/* Digital Event Ticket Pass (Apple Wallet Style Modal) */}
      <EventTicketModal
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        booking={confirmedBooking}
        event={event}
        attendeeName={
          confirmedBooking?.userName ||
          (user ? `${user.firstName} ${user.lastName}` : undefined)
        }
      />
    </div>
  );
};
