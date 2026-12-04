import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { EventResponse } from '../types';
import { eventService, getErrorMessage } from '../services/api';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { getEventImageUrl } from '../utils/eventImages';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  RefreshCw,
  Search,
  User,
} from 'lucide-react';

type Category = 'ALL' | 'SUMMITS' | 'WORKSHOPS' | 'CONFERENCES';

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'ALL', label: 'All Events' },
  { key: 'SUMMITS', label: 'Summits' },
  { key: 'WORKSHOPS', label: 'Workshops' },
  { key: 'CONFERENCES', label: 'Conferences' },
];

export const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<Category>('ALL');

  const fetchEvents = async (page: number) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await eventService.getEvents(page, 9);
      setEvents(data?.content || []);
      setTotalPages(data?.totalPages || 0);
      setCurrentPage(data?.number || 0);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(currentPage);
  }, [currentPage]);

  const eventList = Array.isArray(events) ? events : [];

  const matchesCategory = (event: EventResponse) => {
    if (category === 'ALL') return true;
    const haystack = `${event.title} ${event.description || ''}`.toLowerCase();
    if (category === 'SUMMITS') {
      return (
        haystack.includes('summit') ||
        haystack.includes('cloud') ||
        haystack.includes('ai ') ||
        haystack.includes('keynote')
      );
    }
    if (category === 'WORKSHOPS') {
      return (
        haystack.includes('workshop') ||
        haystack.includes('masterclass') ||
        haystack.includes('bootcamp') ||
        haystack.includes('training')
      );
    }
    return (
      haystack.includes('conference') ||
      haystack.includes('conclave') ||
      haystack.includes('meetup') ||
      haystack.includes('gathering')
    );
  };

  const filteredEvents = eventList.filter((event) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      event.title.toLowerCase().includes(query) ||
      event.venue.toLowerCase().includes(query) ||
      (event.description && event.description.toLowerCase().includes(query));
    return matchesSearch && matchesCategory(event);
  });

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDateBadge = (isoString: string) => {
    const d = new Date(isoString);
    return {
      day: d.toLocaleDateString(undefined, { day: '2-digit' }),
      month: d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
    };
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream">
      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-cream-100/70">
        <div className="pointer-events-none absolute inset-0 bg-grid-ink opacity-40" />
        <div className="container-page relative py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="eyebrow eyebrow-dot text-accent">Events</div>
              <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-ink sm:text-6xl">
                Discover Events
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-base">
                Explore upcoming events, workshops and conferences with secure real-time seat
                reservations.
              </p>
            </div>

            <div className="w-full md:w-80 shrink-0">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events or venues..."
                  className="w-full rounded-full border border-ink/10 bg-white py-3 pl-11 pr-4 text-sm text-ink shadow-sm placeholder:text-ink/35 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body */}
      <div className="container-page py-10 sm:py-12">
        {/* Category Tabs + Count */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="hide-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((item) => (
              <button
                key={item.key}
                onClick={() => setCategory(item.key)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  category === item.key
                    ? 'bg-ink text-cream shadow-sm'
                    : 'border border-ink/10 bg-white/70 text-ink/60 hover:border-ink/25 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!isLoading && !errorMessage && (
            <p className="shrink-0 text-xs font-medium text-ink/45">
              {filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'} available
            </p>
          )}
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid animate-pulse grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-3xl border border-ink/10 bg-white"
              >
                <div className="aspect-[16/11] w-full bg-cream-100" />
                <div className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-1/3 rounded bg-cream-200" />
                    <div className="h-4 w-1/4 rounded bg-cream-200" />
                  </div>
                  <div className="h-7 w-3/4 rounded bg-cream-200" />
                  <div className="space-y-2">
                    <div className="h-3 w-full rounded bg-cream-100" />
                    <div className="h-3 w-5/6 rounded bg-cream-100" />
                  </div>
                  <div className="flex items-center justify-between border-t border-ink/5 pt-4">
                    <div className="h-4 w-20 rounded bg-cream-200" />
                    <div className="h-9 w-32 rounded-full bg-cream-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-accent">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-ink">Failed to load events</h3>
            <p className="mb-6 mt-1 text-sm leading-relaxed text-ink/60">{errorMessage}</p>
            <button
              onClick={() => fetchEvents(currentPage)}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-ink-700"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !errorMessage && filteredEvents.length === 0 && (
          <div className="mx-auto max-w-lg rounded-3xl border border-ink/10 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-100 text-ink/40">
              <Calendar className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-ink">No Events Found</h3>
            <p className="mx-auto mb-6 mt-1.5 max-w-sm text-sm leading-relaxed text-ink/60">
              {searchQuery || category !== 'ALL'
                ? 'No events match your filters. Try a different search term or category.'
                : 'There are currently no upcoming events scheduled. Please check back soon.'}
            </p>
            {(searchQuery || category !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setCategory('ALL');
                }}
                className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink/70 shadow-sm transition-colors hover:bg-cream-50"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Event Grid */}
        {!isLoading && !errorMessage && filteredEvents.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const imageUrl = getEventImageUrl(event.title, event.id);
              const badge = getDateBadge(event.startTime);
              const capacity = event.inventory?.capacity ?? 0;
              const available = event.inventory?.availableSeats ?? 0;
              const fillPercent = capacity > 0 ? ((capacity - available) / capacity) * 100 : 0;

              return (
                <article
                  key={event.id}
                  className="card-lift group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white"
                >
                  <div className="relative aspect-[16/11] overflow-hidden border-b border-ink/5 bg-cream-100">
                    <img
                      src={imageUrl}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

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

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl leading-tight tracking-tight text-ink transition-colors group-hover:text-accent">
                      {event.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/55 sm:text-sm">
                      {event.description}
                    </p>

                    <div className="mt-4 space-y-2.5 text-xs text-ink/60">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" />
                        <span className="font-medium text-ink">{formatDate(event.startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-ink/30" />
                        <span>Until {formatDate(event.endTime)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/30" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 shrink-0 text-ink/30" />
                        <span className="truncate">
                          Hosted by {event.organizer?.firstName || 'Event'}{' '}
                          {event.organizer?.lastName || 'Organizer'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex-1">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                        <span>{available} seats remaining</span>
                        <span>{Math.round(fillPercent)}% reserved</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                        <div
                          className="h-full rounded-full bg-ink transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, fillPercent))}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                      <div className="text-xs text-ink/45">
                        Capacity:{' '}
                        <span className="font-semibold text-ink">{capacity}</span>
                      </div>
                      <Link
                        to={`/events/${event.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-ink-700"
                      >
                        <span>View &amp; Reserve &rarr;</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
              className="rounded-full border border-ink/10 bg-white p-2.5 text-ink/70 shadow-sm transition-colors hover:bg-cream-50 disabled:opacity-40"
              aria-label="Previous Page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="rounded-full border border-ink/10 bg-white px-5 py-2 text-xs font-semibold text-ink/60">
              Page {currentPage + 1} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage >= totalPages - 1}
              className="rounded-full border border-ink/10 bg-white p-2.5 text-ink/70 shadow-sm transition-colors hover:bg-cream-50 disabled:opacity-40"
              aria-label="Next Page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-cream-100/70 px-6 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-display text-2xl text-ink">Planning something bigger?</p>
            <p className="mt-1 text-sm text-ink/55">
              Create an account to reserve seats with live availability and instant confirmation.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-accent-700"
          >
            Create an Account
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
