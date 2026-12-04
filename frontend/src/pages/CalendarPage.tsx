import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EventResponse } from '../types';
import { eventService, getErrorMessage } from '../services/api';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { EVENT_IMAGES, getEventImageUrl } from '../utils/eventImages';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Calendar current view state (defaulting to December 2026 where sample events are seeded)
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 11, 1)); // December 2026
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'EVENTFLOW' | 'WORKSHOPS'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<EventResponse | null>(null);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    eventService
      .getEvents(0, 100)
      .then((res) => {
        if (mounted && res && Array.isArray(res.content)) {
          setEvents(res.content);
        }
      })
      .catch((err) => {
        if (mounted) {
          setErrorMessage(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Filter events by category
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (activeCategory === 'ALL') return true;
      if (activeCategory === 'EVENTFLOW') {
        return e.title.toLowerCase().includes('summit') || e.title.toLowerCase().includes('cloud');
      }
      if (activeCategory === 'WORKSHOPS') {
        return e.title.toLowerCase().includes('workshop') || e.title.toLowerCase().includes('masterclass');
      }
      return true;
    });
  }, [events, activeCategory]);

  // Calendar grid calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonthName = monthNames[(month + 11) % 12];
  const nextMonthName = monthNames[(month + 1) % 12];
  const currentMonthName = monthNames[month];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday

  // Days array for rendering
  const calendarCells = useMemo(() => {
    const cells: { day: number | null; dateStr: string | null; isCurrentMonth: boolean }[] = [];

    // Leading empty days from prev month
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      cells.push({
        day: prevMonthDays - i,
        dateStr: null,
        isCurrentMonth: false,
      });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateStr,
        isCurrentMonth: true,
      });
    }

    // Trailing days to fill 35 or 42 cells (full weeks)
    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        day: d,
        dateStr: null,
        isCurrentMonth: false,
      });
    }

    return cells;
  }, [year, month, daysInMonth, firstDayIndex]);

  // Map events to date strings
  const eventsByDate = useMemo(() => {
    const map: { [key: string]: EventResponse[] } = {};
    filteredEvents.forEach((ev) => {
      const evDate = new Date(ev.startTime);
      const key = `${evDate.getFullYear()}-${String(evDate.getMonth() + 1).padStart(2, '0')}-${String(
        evDate.getDate()
      ).padStart(2, '0')}`;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [filteredEvents]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedEvent(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedEvent(null);
  };

  const handleToday = () => {
    setCurrentDate(new Date(2026, 11, 1)); // Default sample data year
    setSelectedEvent(null);
  };

  const formatEventTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Color chips based on event type
  const getEventChipStyle = (title: string) => {
    const lower = title.toLowerCase();
    if (lower.includes('cloud') || lower.includes('summit')) {
      return 'bg-ink text-cream border-ink hover:bg-ink-700';
    }
    if (lower.includes('cyber') || lower.includes('security')) {
      return 'bg-accent text-white border-accent-700 hover:bg-accent-700';
    }
    if (lower.includes('react') || lower.includes('web')) {
      return 'bg-amber-500 text-ink border-amber-600 hover:bg-amber-600';
    }
    return 'bg-ink-600 text-cream border-ink-700 hover:bg-ink-700';
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <img
          src={EVENT_IMAGES.lightTunnel}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-accent/20 blur-[120px]" />

        <div className="container-page relative py-16 text-center sm:py-20">
          <div className="eyebrow eyebrow-dot justify-center text-cream/60">Calendar</div>
          <h1 className="mt-4 font-display text-5xl tracking-tight text-cream sm:text-6xl">
            Upcoming Events
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream/60 sm:text-base">
            Discover scheduled conferences, masterclasses, and executive summits with
            real-time seat tracking.
          </p>
        </div>
      </section>

      <div className="container-page pt-10 sm:pt-12">
        {/* Filter Bar & Month Navigation */}
        <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 md:flex-row md:items-center">
          <div className="hide-scrollbar flex flex-wrap items-center gap-2 overflow-x-auto">
            <span className="mr-1 hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40 sm:inline">
              Filter
            </span>
            <button
              onClick={() => setActiveCategory('ALL')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                activeCategory === 'ALL'
                  ? 'bg-ink text-cream shadow-sm'
                  : 'border border-ink/10 bg-white/70 text-ink/60 hover:border-ink/25 hover:text-ink'
              }`}
            >
              All Events
            </button>
            <button
              onClick={() => setActiveCategory('EVENTFLOW')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                activeCategory === 'EVENTFLOW'
                  ? 'bg-accent text-white shadow-sm'
                  : 'border border-accent-200 bg-accent-50 text-accent-700 hover:bg-accent-100'
              }`}
            >
              EventFlow Summits
            </button>
            <button
              onClick={() => setActiveCategory('WORKSHOPS')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                activeCategory === 'WORKSHOPS'
                  ? 'bg-ink text-cream shadow-sm'
                  : 'border border-ink/10 bg-white/70 text-ink/60 hover:border-ink/25 hover:text-ink'
              }`}
            >
              Workshops &amp; Masterclasses
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevMonth}
              className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-2 text-xs font-semibold text-ink/60 shadow-sm transition-colors hover:border-ink/25 hover:text-ink"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{prevMonthName}</span>
            </button>

            <span className="min-w-[7.5rem] px-1 text-center text-sm font-semibold text-ink">
              {currentMonthName} {year}
            </span>

            <button
              onClick={handleNextMonth}
              className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-2 text-xs font-semibold text-ink/60 shadow-sm transition-colors hover:border-ink/25 hover:text-ink"
            >
              <span className="hidden sm:inline">{nextMonthName}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={handleToday}
              className="hidden rounded-full px-2.5 py-2 text-xs font-medium text-ink/40 transition-colors hover:bg-white hover:text-ink sm:inline-block"
            >
              Dec 2026
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-ink/45">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
            <p className="text-sm font-medium">Loading events calendar...</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <div className="mx-auto my-12 max-w-lg rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-accent" />
            <h3 className="text-base font-bold text-ink">Unable to load calendar events</h3>
            <p className="mt-1 text-xs text-ink/60">{errorMessage}</p>
          </div>
        )}

        {/* Calendar Grid */}
        {!isLoading && !errorMessage && (
          <div className="relative mt-8">
            <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
              <div className="grid grid-cols-7 divide-x divide-white/10 bg-ink text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/80">
                {['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'].map((d) => (
                  <div key={d} className="px-1 py-3 sm:px-2">
                    <span className="hidden sm:inline">{d}</span>
                    <span className="sm:hidden">{d.slice(0, 3)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-ink/10 bg-cream-50/60">
                {calendarCells.map((cell, idx) => {
                  const dayEvents = cell.dateStr ? eventsByDate[cell.dateStr] || [] : [];
                  const today = new Date();
                  const isToday =
                    cell.isCurrentMonth &&
                    cell.day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear();

                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[105px] flex-col justify-between p-1.5 transition-colors sm:min-h-[125px] sm:p-2.5 ${
                        cell.isCurrentMonth ? 'bg-white' : 'bg-cream-50/80 text-ink/30'
                      } ${isToday ? 'ring-2 ring-inset ring-accent/40' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold sm:text-sm ${
                            isToday
                              ? 'bg-accent font-bold text-white'
                              : cell.isCurrentMonth
                              ? 'text-ink'
                              : 'text-ink/30'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="text-[10px] font-bold text-ink/35 sm:hidden">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex-1 space-y-1.5">
                        {dayEvents.map((ev) => {
                          const chipStyle = getEventChipStyle(ev.title);
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => setSelectedEvent(ev)}
                              className={`block w-full truncate rounded-md border px-2 py-1 text-left text-[11px] font-semibold leading-tight shadow-sm transition-all ${chipStyle}`}
                              title={`${ev.title} - Click for details`}
                            >
                              <span className="block truncate">{ev.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Event Preview Modal */}
            {selectedEvent && (
              <div
                role="dialog"
                aria-label="Event Preview"
                className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
              >
                <div className="relative w-full max-w-sm animate-scale-up rounded-3xl border border-ink/10 bg-white p-5 text-left shadow-lift">
                  <button
                    onClick={() => setSelectedEvent(null)}
                    className="absolute right-3.5 top-3.5 rounded-full p-1.5 text-ink/35 transition-colors hover:bg-cream-100 hover:text-ink"
                    aria-label="Close preview"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="mb-3 flex items-start gap-3 pr-6">
                    <img
                      src={getEventImageUrl(selectedEvent.title, selectedEvent.id)}
                      alt={selectedEvent.title}
                      className="h-14 w-14 shrink-0 rounded-xl border border-ink/10 object-cover"
                    />
                    <div>
                      <div className="eyebrow eyebrow-dot text-accent">Selected Event</div>
                      <h3 className="mt-1 line-clamp-2 font-display text-xl leading-snug text-ink">
                        {selectedEvent.title}
                      </h3>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2 rounded-2xl border border-ink/10 bg-cream-50 p-3 text-xs text-ink/60">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-ink/30" />
                      <span>
                        {formatEventTime(selectedEvent.startTime)} -{' '}
                        {formatEventTime(selectedEvent.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/30" />
                      <span className="truncate">{selectedEvent.venue}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-ink/45">Live Availability:</span>
                      <AvailabilityBadge inventory={selectedEvent.inventory} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/events/${selectedEvent.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700"
                    >
                      <span>Reserve Seats</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => setSelectedEvent(null)}
                      className="rounded-full border border-ink/10 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink/60 transition-colors hover:bg-cream-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 text-center text-xs text-ink/45">
          Do you have an event you would like featured on our calendar? Email us at{' '}
          <a
            href="mailto:organizers@eventflow.com"
            className="font-semibold text-accent transition-colors hover:text-accent-700"
          >
            organizers@eventflow.com
          </a>
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 rounded-[2rem] border border-ink/10 bg-cream-100/70 p-8 text-center sm:p-12">
          <div className="eyebrow eyebrow-dot justify-center text-accent">Event Registration</div>
          <h2 className="mt-3 font-display text-3xl tracking-tight text-ink sm:text-4xl">
            Would You Like To Attend Our Next Event?
          </h2>
          <p className="mx-auto mb-6 mt-2 max-w-md text-xs leading-relaxed text-ink/55 sm:text-sm">
            All tickets are backed by atomic seat holds and verified against our real-time
            PostgreSQL database.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/events"
              className="w-full rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700 sm:w-auto sm:text-sm"
            >
              Browse Event Catalog
            </Link>
            <Link
              to="/register"
              className="w-full rounded-full border border-ink/15 bg-white px-6 py-2.5 text-xs font-semibold text-ink/70 shadow-sm transition-colors hover:bg-cream-50 sm:w-auto sm:text-sm"
            >
              Create Attendee Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
