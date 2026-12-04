import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { EventResponse } from '../types';
import { eventService } from '../services/api';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { EVENT_IMAGES, getEventImageUrl } from '../utils/eventImages';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Timer,
  User,
} from 'lucide-react';

const MARQUEE_ITEMS = [
  'Summits',
  'Conferences',
  'Workshops',
  'Masterclasses',
  'Meetups',
  'Keynotes',
  'Networking',
];

export const HomePage: React.FC = () => {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    eventService
      .getEvents(0, 6)
      .then((res) => {
        if (mounted && res && Array.isArray(res.content)) {
          setEvents(res.content);
        }
      })
      .catch((err) => {
        console.warn('Failed to load home page events:', err);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const featuredEvent = events[featuredIndex] || events[0] || {
    id: 1,
    title: 'Global Cloud & AI Summit 2026',
    description:
      'The premier conference for distributed systems, cloud computing, and high-concurrency architectures.',
    venue: 'Convention Center Hall A, San Francisco, CA',
    startTime: '2026-12-06T09:00:00Z',
    endTime: '2026-12-07T18:00:00Z',
    capacity: 100,
    availableSeats: 100,
    heldSeats: 0,
    bookedSeats: 0,
    inventory: {
      id: 1,
      eventId: 1,
      capacity: 100,
      availableSeats: 100,
      heldSeats: 0,
      bookedSeats: 0,
      version: 0,
    },
    organizer: {
      id: 1,
      email: 'organizer@eventflow.com',
      name: 'Sarah Connor',
      firstName: 'Sarah',
      lastName: 'Connor',
    },
    createdAt: new Date().toISOString(),
  };

  const nextFeatured = () => {
    if (events.length > 0) {
      setFeaturedIndex((prev) => (prev + 1) % events.length);
    }
  };

  const prevFeatured = () => {
    if (events.length > 0) {
      setFeaturedIndex((prev) => (prev - 1 + events.length) % events.length);
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDateBadge = (isoString?: string) => {
    const d = isoString ? new Date(isoString) : new Date();
    return {
      day: d.toLocaleDateString(undefined, { day: '2-digit' }),
      month: d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
    };
  };

  const featuredBadge = getDateBadge(featuredEvent.startTime);

  return (
    <div className="overflow-x-hidden bg-cream text-ink">
      {/* ------------------------------------------------------------------ */}
      {/* 1. Hero                                                            */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-60" />
        <div className="pointer-events-none absolute -left-48 -top-24 h-[560px] w-[560px] rounded-full bg-accent/25 blur-[150px]" />
        <div className="pointer-events-none absolute -right-24 top-24 h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-[130px]" />

        <div className="container-page relative grid items-center gap-14 pb-16 pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-20">
          <div className="lg:col-span-6">
            <div className="eyebrow eyebrow-dot text-cream/60">
              Discover &bull; Connect &bull; Experience
            </div>

            <h1 className="mt-6 max-w-xl font-display text-5xl leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-7xl">
              Discover Events That Inspire You
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/65">
              A modern event reservation platform engineered for high-concurrency access.
              Reserve limited-capacity seats with guaranteed allocation and real-time
              inventory integrity.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/events"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(225,29,72,0.9)] transition-colors hover:bg-accent-700"
              >
                Explore Events
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/20 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:border-cream/40 hover:bg-cream/10"
              >
                Become an Organizer
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-cream/10 pt-8">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
                  Booking integrity
                </dt>
                <dd className="mt-1.5 font-display text-3xl text-cream">100%</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
                  Hold window
                </dt>
                <dd className="mt-1.5 font-display text-3xl text-cream">2 min</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
                  Oversells
                </dt>
                <dd className="mt-1.5 font-display text-3xl text-cream">Zero</dd>
              </div>
            </dl>
          </div>

          {/* Hero visual */}
          <div className="relative lg:col-span-6">
            <div className="absolute -inset-3 rounded-[2.5rem] border border-cream/10" />
            <div className="relative overflow-hidden rounded-[2rem] border border-cream/15 bg-ink-800 shadow-lift">
              <div className="relative aspect-[4/3] sm:aspect-[16/11]">
                <img
                  src={getEventImageUrl(featuredEvent.title, featuredEvent.id)}
                  alt={featuredEvent.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />

                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-ink/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/90 backdrop-blur">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Live inventory
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/45">
                    Next up
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl leading-tight text-cream sm:text-3xl">
                    {featuredEvent.title}
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-cream/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-cream/50" />
                      {formatDate(featuredEvent.startTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-cream/50" />
                      {featuredEvent.venue}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-cream/10 px-6 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/35">
                    Availability
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-cream">
                    {featuredEvent.inventory.availableSeats} of {featuredEvent.inventory.capacity}{' '}
                    seats open
                  </p>
                </div>
                <Link
                  to={`/events/${featuredEvent.id}`}
                  className="rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-white"
                >
                  View event
                </Link>
              </div>
            </div>

            {/* Floating date card */}
            <div className="absolute -bottom-7 -left-4 hidden rounded-2xl border border-ink/10 bg-cream px-5 py-4 shadow-soft sm:block">
              <p className="font-display text-4xl leading-none text-ink">{featuredBadge.day}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink/45">
                {featuredBadge.month}
              </p>
            </div>
          </div>
        </div>

        {/* Marquee */}
        <div className="relative border-t border-cream/10 py-4">
          <div className="mask-fade-x overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-8">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="inline-flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.28em] text-cream/35"
                  aria-hidden={index >= MARQUEE_ITEMS.length}
                >
                  {item}
                  <span className="text-accent">✦</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Platform Introduction                                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page py-20 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="eyebrow eyebrow-dot text-accent">Why EventFlow</div>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              The modern platform for live experiences and guaranteed reservations.
            </h2>
          </div>

          <div className="lg:col-span-7">
            <div className="space-y-4 text-sm leading-relaxed text-ink/65 sm:text-base">
              <p>
                EventFlow is built for organizations and attendees who value reliability,
                fairness, and speed. We eliminate booking conflicts and phantom availability
                through transactional seat allocation.
              </p>
              <p>
                Backed by PostgreSQL row-level locks, automatic two-minute hold release timers,
                and strict idempotency handling, every ticket confirmed on EventFlow is
                mathematically protected against overselling.
              </p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Zero overselling',
                  text: 'Row-level locks keep inventory exact under heavy concurrency.',
                },
                {
                  icon: Timer,
                  title: 'Automatic hold expiry',
                  text: 'Unconfirmed seats return to the pool after two minutes.',
                },
                {
                  icon: Fingerprint,
                  title: 'Idempotent confirmations',
                  text: 'Retries never create duplicate bookings or extra seats.',
                },
                {
                  icon: LockKeyhole,
                  title: 'Ownership enforced',
                  text: 'Every hold and booking is verified against the signed-in user.',
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-ink/10 bg-white/60 p-5"
                >
                  <Icon className="h-5 w-5 text-accent" />
                  <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink/55">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-accent"
              >
                Browse current event listings
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 3. Featured Event                                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-y border-ink/10 bg-cream-100/70 py-20">
        <div className="container-page">
          <div className="mb-9 flex items-end justify-between gap-4">
            <div>
              <div className="eyebrow eyebrow-dot text-accent">Showcase</div>
              <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
                Featured Event
              </h2>
            </div>

            {events.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={prevFeatured}
                  aria-label="Previous featured event"
                  className="rounded-full border border-ink/15 bg-white p-2.5 text-ink/60 transition-colors hover:border-ink/30 hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextFeatured}
                  aria-label="Next featured event"
                  className="rounded-full border border-ink/15 bg-white p-2.5 text-ink/60 transition-colors hover:border-ink/30 hover:text-ink"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft lg:grid-cols-12">
            <div className="relative min-h-[280px] lg:col-span-7 lg:min-h-[420px]">
              <img
                src={getEventImageUrl(featuredEvent.title, featuredEvent.id)}
                alt={featuredEvent.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />

              <div className="absolute left-5 top-5 rounded-2xl bg-white/95 px-4 py-3 text-center shadow-sm backdrop-blur">
                <p className="font-display text-3xl leading-none text-ink">
                  {getDateBadge(featuredEvent.startTime).day}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink/50">
                  {getDateBadge(featuredEvent.startTime).month}
                </p>
              </div>

              <div className="absolute bottom-5 left-5">
                <AvailabilityBadge inventory={featuredEvent.inventory} />
              </div>
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
              <div>
                <span className="eyebrow eyebrow-dot text-accent">Our Next Event</span>

                <h3 className="mt-4 font-display text-3xl leading-tight tracking-tight text-ink sm:text-4xl">
                  {featuredEvent.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-ink/60 line-clamp-3">
                  {featuredEvent.description}
                </p>

                <div className="mt-6 space-y-3 text-sm text-ink/60">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 shrink-0 text-accent" />
                    <span>{formatDate(featuredEvent.startTime)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-ink/35" />
                    <span className="truncate">{featuredEvent.venue}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <User className="h-4 w-4 shrink-0 text-ink/35" />
                    <span className="truncate">
                      Hosted by {featuredEvent.organizer?.firstName || 'Event'}{' '}
                      {featuredEvent.organizer?.lastName || 'Organizer'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/35">
                    Seats available
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ink">
                    {featuredEvent.inventory.availableSeats} left
                  </p>
                </div>
                <Link
                  to={`/events/${featuredEvent.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-ink-700"
                >
                  View Details
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. Upcoming Events                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page py-20 lg:py-28">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="eyebrow eyebrow-dot text-accent">Schedule</div>
            <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
              Upcoming Events
            </h2>
            <p className="mt-2 max-w-xl text-sm text-ink/55">
              Browse upcoming limited-capacity events with live seat reservation.
            </p>
          </div>

          <Link
            to="/events"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-accent"
          >
            View all events
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.slice(0, 3).map((event) => {
            const badge = getDateBadge(event.startTime);
            return (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="card-lift group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-cream-100">
                  <img
                    src={getEventImageUrl(event.title, event.id)}
                    alt={event.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />

                  <div className="absolute left-4 top-4 rounded-xl bg-white/95 px-3 py-2 text-center shadow-sm backdrop-blur">
                    <p className="font-display text-2xl leading-none text-ink">{badge.day}</p>
                    <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/50">
                      {badge.month}
                    </p>
                  </div>

                  <div className="absolute right-4 top-4">
                    <AvailabilityBadge inventory={event.inventory} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-2xl leading-tight text-ink transition-colors group-hover:text-accent">
                      {event.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/55">
                      {event.description}
                    </p>

                    <div className="mt-4 space-y-2 text-xs text-ink/55">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" />
                        <span>{formatDate(event.startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/35" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                      Reserve a seat
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition-colors group-hover:text-accent">
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 5. Testimonials                                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-ink py-20 text-cream lg:py-24">
        <div className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[140px]" />
        <div className="container-page relative">
          <div className="mx-auto max-w-xl text-center">
            <div className="eyebrow eyebrow-dot justify-center text-accent">Community</div>
            <h2 className="mt-4 font-display text-4xl tracking-tight text-cream sm:text-5xl">
              Trusted by Organizers and Attendees
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <figure className="rounded-3xl border border-cream/10 bg-cream/[0.04] p-7 sm:p-9">
              <div className="font-display text-5xl leading-none text-accent">&ldquo;</div>
              <blockquote className="mt-2 text-base leading-relaxed text-cream/75">
                EventFlow transformed our annual summit. Concurrency safety meant 500 tickets
                sold out in minutes without a single duplicate reservation or database conflict.
              </blockquote>
              <figcaption className="mt-6 border-t border-cream/10 pt-5">
                <p className="text-sm font-semibold text-cream">Ananya Patel</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-cream/40">
                  Director of Events, CloudNext
                </p>
              </figcaption>
            </figure>

            <figure className="rounded-3xl border border-cream/10 bg-cream/[0.04] p-7 sm:p-9">
              <div className="font-display text-5xl leading-none text-accent">&ldquo;</div>
              <blockquote className="mt-2 text-base leading-relaxed text-cream/75">
                The two-minute TTL hold countdown gave our attendees peace of mind. They could
                complete registration knowing their seat was strictly reserved in real-time.
              </blockquote>
              <figcaption className="mt-6 border-t border-cream/10 pt-5">
                <p className="text-sm font-semibold text-cream">Marcus Reed</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-cream/40">
                  Principal Architect, SystemsTech
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 6. Event Highlights                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page py-20 lg:py-28">
        <div className="mb-10 max-w-xl">
          <div className="eyebrow eyebrow-dot text-accent">Spotlight</div>
          <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Event Highlights
          </h2>
          <p className="mt-2 text-sm text-ink/55">
            Curated gatherings across technology, design, and engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              image: EVENT_IMAGES.glassFacade,
              alt: 'High-Capacity Architecture',
              number: '01',
              title: 'High-Capacity Architecture Summits',
              text: 'Multi-track technological gatherings focusing on distributed consensus, microservices, and scale.',
              link: 'Explore summits',
            },
            {
              image: EVENT_IMAGES.neonInterior,
              alt: 'Design & UI',
              number: '02',
              title: 'Creative Design & UI Engineering',
              text: 'Hands-on masterclasses in modern design systems, fluid motion, and responsive frontend architecture.',
              link: 'Explore masterclasses',
            },
            {
              image: EVENT_IMAGES.honeycombCeiling,
              alt: 'Engineering Cohorts',
              number: '03',
              title: 'Exclusive Engineering Masterclasses',
              text: 'Intimate cohorts with industry leaders exploring real-world reliability and zero-downtime deployments.',
              link: 'Explore cohorts',
            },
          ].map((highlight) => (
            <article
              key={highlight.number}
              className="card-lift group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white"
            >
              <div className="relative aspect-[16/11] overflow-hidden bg-cream-100">
                <img
                  src={highlight.image}
                  alt={highlight.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] font-semibold text-cream backdrop-blur">
                  {highlight.number}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-2xl leading-tight text-ink">
                    {highlight.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink/55">{highlight.text}</p>
                </div>
                <Link
                  to="/events"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-700"
                >
                  {highlight.link}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 7. Final CTA                                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pb-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-accent px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-30" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-ink/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <div className="eyebrow justify-center text-white/70">Get Started</div>
            <h2 className="mt-4 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Ready to experience your next event?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">
              Discover limited-capacity summits and reserve your seat with guaranteed
              concurrency safety and instant confirmation.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/events"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-cream sm:w-auto"
              >
                Explore All Events
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
              >
                Create an Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
