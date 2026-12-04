import React, { useState, useEffect, useCallback } from 'react';
import { EventResponse, CreateEventRequest, UpdateEventRequest } from '../types';
import { eventService, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  ExternalLink,
  Layers,
  Loader2,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const inputClass =
  'w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm placeholder:text-ink/30 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10';
const labelClass =
  'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-ink/50';

export const OrganizerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState<EventResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Create Event Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState<CreateEventRequest>({
    title: '',
    description: '',
    venue: '',
    startTime: '',
    endTime: '',
    capacity: 100,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Event Modal State
  const [editingEvent, setEditingEvent] = useState<EventResponse | null>(null);
  const [editForm, setEditForm] = useState<UpdateEventRequest>({});
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Event State
  const [deletingEvent, setDeletingEvent] = useState<EventResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchOrganizerEvents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Get all events and filter by current organizer ID
      const page = await eventService.getEvents(0, 100);
      const myEvents = page.content.filter((e) => e.organizer.id === user?.id);
      setEvents(myEvents);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchOrganizerEvents();
  }, [fetchOrganizerEvents]);

  // Aggregate Inventory Metrics
  const totalEvents = events.length;
  const totalCapacity = events.reduce((sum, e) => sum + e.inventory.capacity, 0);
  const totalBooked = events.reduce((sum, e) => sum + e.inventory.bookedSeats, 0);
  const totalHeld = events.reduce((sum, e) => sum + e.inventory.heldSeats, 0);
  const totalAvailable = events.reduce((sum, e) => sum + e.inventory.availableSeats, 0);

  // 1. Create Event Handler
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (new Date(createForm.endTime) <= new Date(createForm.startTime)) {
      setCreateError('End time must be after start time');
      return;
    }

    setIsCreating(true);
    try {
      // Format to ISO string for backend
      const payload: CreateEventRequest = {
        ...createForm,
        startTime: new Date(createForm.startTime).toISOString(),
        endTime: new Date(createForm.endTime).toISOString(),
        capacity: Number(createForm.capacity),
      };

      await eventService.createEvent(payload);
      showToast('Event created successfully with initial inventory!', 'success');
      setShowCreateModal(false);
      setCreateForm({
        title: '',
        description: '',
        venue: '',
        startTime: '',
        endTime: '',
        capacity: 100,
      });
      await fetchOrganizerEvents();
    } catch (err) {
      setCreateError(getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  // 2. Open Edit Modal
  const openEditModal = (event: EventResponse) => {
    setEditingEvent(event);
    setEditForm({
      title: event.title,
      description: event.description,
      venue: event.venue,
      startTime: event.startTime.slice(0, 16),
      endTime: event.endTime.slice(0, 16),
      capacity: event.inventory.capacity,
    });
    setEditError(null);
  };

  // 3. Edit Event Handler
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    setEditError(null);
    setIsEditing(true);

    try {
      const payload: UpdateEventRequest = {
        ...editForm,
        startTime: editForm.startTime ? new Date(editForm.startTime).toISOString() : undefined,
        endTime: editForm.endTime ? new Date(editForm.endTime).toISOString() : undefined,
        capacity: editForm.capacity ? Number(editForm.capacity) : undefined,
      };

      await eventService.updateEvent(editingEvent.id, payload);
      showToast('Event updated successfully.', 'success');
      setEditingEvent(null);
      await fetchOrganizerEvents();
    } catch (err) {
      setEditError(getErrorMessage(err));
    } finally {
      setIsEditing(false);
    }
  };

  // 4. Delete Event Handler
  const handleDeleteEvent = async () => {
    if (!deletingEvent) return;

    setIsDeleting(true);
    try {
      await eventService.deleteEvent(deletingEvent.id);
      showToast('Event deleted successfully.', 'info');
      setDeletingEvent(null);
      await fetchOrganizerEvents();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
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

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream pb-20">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-cream-100/70">
        <div className="pointer-events-none absolute inset-0 bg-grid-ink opacity-40" />
        <div className="container-page relative py-12 sm:py-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="eyebrow eyebrow-dot text-accent">Organizer Workspace</div>
              <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-ink sm:text-6xl">
                Organizer Dashboard
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-base">
                Create events, monitor seat inventory reconciliation, and manage bookings with
                atomic concurrency.
              </p>
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-accent px-5 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-accent-700 md:self-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Event</span>
            </button>
          </div>
        </div>
      </section>

      <div className="container-page py-10">
        {/* Aggregate Metrics */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
          <div className="rounded-3xl border border-ink/10 bg-ink p-5 text-cream shadow-sm">
            <div className="flex items-center justify-between text-cream/50">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Total Events
              </span>
              <Layers className="h-4 w-4 text-cream/40" />
            </div>
            <div className="mt-2 font-display text-4xl text-cream">{totalEvents}</div>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-ink/40">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Total Seats
              </span>
              <Users className="h-4 w-4 text-ink/30" />
            </div>
            <div className="mt-2 font-display text-4xl text-ink">{totalCapacity}</div>
          </div>

          <div className="rounded-3xl border border-emerald-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Available
              </span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            </div>
            <div className="mt-2 font-display text-4xl text-emerald-600">{totalAvailable}</div>
          </div>

          <div className="rounded-3xl border border-amber-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-amber-600">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Held (TTL)
              </span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 font-display text-4xl text-amber-600">{totalHeld}</div>
          </div>

          <div className="col-span-2 rounded-3xl border border-ink/10 bg-white p-5 shadow-sm md:col-span-1">
            <div className="flex items-center justify-between text-ink/40">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Confirmed
              </span>
              <CheckCircle2 className="h-4 w-4 text-ink/30" />
            </div>
            <div className="mt-2 font-display text-4xl text-ink">{totalBooked}</div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-3xl border border-ink/10 bg-white">
            <Loader2 className="h-7 w-7 animate-spin text-accent" />
            <p className="text-sm font-medium text-ink/45">
              Loading your organizer portfolio...
            </p>
          </div>
        )}

        {/* Error */}
        {!isLoading && errorMessage && (
          <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-2 h-10 w-10 text-accent" />
            <h3 className="text-base font-bold text-ink">Failed to load events</h3>
            <p className="mb-4 mt-1 text-sm text-ink/55">{errorMessage}</p>
            <button
              onClick={fetchOrganizerEvents}
              className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-ink-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !errorMessage && events.length === 0 && (
          <div className="mx-auto max-w-md rounded-3xl border border-ink/10 bg-white p-12 text-center shadow-sm">
            <Calendar className="mx-auto mb-3 h-12 w-12 text-ink/20" />
            <h3 className="text-base font-bold text-ink">No Events Created Yet</h3>
            <p className="mb-6 mt-1 text-sm text-ink/55">
              Get started by creating your first event. Seat inventory will be initialized
              automatically.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700"
            >
              <Plus className="h-4 w-4 text-accent" />
              <span>Create Event</span>
            </button>
          </div>
        )}

        {/* Events Table */}
        {!isLoading && !errorMessage && events.length > 0 && (
          <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl tracking-tight text-ink">
                  Your Events
                </h2>
                <p className="mt-0.5 text-xs text-ink/45">
                  Live inventory reconciliation across all published events.
                </p>
              </div>
              <span className="rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-[11px] font-semibold text-ink/50">
                {events.length} published
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-ink/60">
                <thead className="border-b border-ink/10 bg-cream-50 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">
                  <tr>
                    <th className="px-6 py-4">Event Details</th>
                    <th className="hidden px-6 py-4 lg:table-cell">Schedule &amp; Venue</th>
                    <th className="hidden px-6 py-4 text-center md:table-cell">Capacity</th>
                    <th className="px-6 py-4 text-center">Available</th>
                    <th className="px-6 py-4 text-center">Held</th>
                    <th className="px-6 py-4 text-center">Booked</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {events.map((event) => {
                    const hasReservations =
                      event.inventory.heldSeats > 0 || event.inventory.bookedSeats > 0;

                    return (
                      <tr key={event.id} className="transition-colors hover:bg-cream-50/60">
                        <td className="min-w-[220px] px-6 py-4">
                          <div className="text-sm font-semibold text-ink">{event.title}</div>
                          <div className="mt-0.5 line-clamp-1 max-w-xs text-xs text-ink/35">
                            {event.description}
                          </div>
                        </td>

                        <td className="hidden space-y-0.5 px-6 py-4 text-xs lg:table-cell">
                          <div className="font-medium text-ink/75">
                            {formatDate(event.startTime)}
                          </div>
                          <div className="text-ink/45">{event.venue}</div>
                        </td>

                        <td className="hidden px-6 py-4 text-center font-bold text-ink md:table-cell">
                          {event.inventory.capacity}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-center">
                          <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            {event.inventory.availableSeats}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-center">
                          <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                            {event.inventory.heldSeats}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-center">
                          <span className="inline-block rounded-full border border-ink/10 bg-cream-100 px-2.5 py-0.5 text-xs font-bold text-ink/70">
                            {event.inventory.bookedSeats}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/events/${event.id}`}
                              className="rounded-full p-2 text-ink/45 transition-colors hover:bg-cream-100 hover:text-ink"
                              title="View Public Page"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => openEditModal(event)}
                              className="rounded-full p-2 text-ink/45 transition-colors hover:bg-amber-50 hover:text-amber-600"
                              title="Edit Event"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeletingEvent(event)}
                              className={`rounded-full p-2 transition-colors ${
                                hasReservations
                                  ? 'cursor-not-allowed text-ink/15'
                                  : 'text-ink/45 hover:bg-rose-50 hover:text-rose-600'
                              }`}
                              title={
                                hasReservations
                                  ? 'Cannot delete event with active holds or bookings'
                                  : 'Delete Event'
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CREATE EVENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg animate-scale-up rounded-3xl border border-ink/10 bg-cream-50 p-6 shadow-lift sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <div className="eyebrow eyebrow-dot text-accent">New Event</div>
                <h3 className="mt-1 font-display text-3xl tracking-tight text-ink">
                  Create New Event
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-full p-1.5 text-ink/35 transition-colors hover:bg-white hover:text-ink"
                aria-label="Close create event dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createError && (
              <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className={labelClass}>Event Title</label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="e.g. Snovasys Tech Conclave 2026"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  required
                  rows={3}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="Detailed agenda and description of the event..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Venue / Location</label>
                <input
                  type="text"
                  required
                  value={createForm.venue}
                  onChange={(e) => setCreateForm({ ...createForm, venue: e.target.value })}
                  placeholder="e.g. Grand Auditorium, Cyber City"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={createForm.startTime}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, startTime: e.target.value })
                    }
                    className={`${inputClass} text-xs`}
                  />
                </div>
                <div>
                  <label className={labelClass}>End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={createForm.endTime}
                    onChange={(e) => setCreateForm({ ...createForm, endTime: e.target.value })}
                    className={`${inputClass} text-xs`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Total Seat Capacity</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={createForm.capacity}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      capacity: parseInt(e.target.value) || 1,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-ink/10 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-full border border-ink/10 bg-white px-4 py-2.5 text-sm font-semibold text-ink/60 transition-colors hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700 disabled:opacity-50"
                >
                  {isCreating && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
                  <span>Publish Event</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT EVENT MODAL */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg animate-scale-up rounded-3xl border border-ink/10 bg-cream-50 p-6 shadow-lift sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <div className="eyebrow eyebrow-dot text-accent">Edit Event</div>
                <h3 className="mt-1 font-display text-3xl tracking-tight text-ink">
                  Event #{editingEvent.id}
                </h3>
              </div>
              <button
                onClick={() => setEditingEvent(null)}
                className="rounded-full p-1.5 text-ink/35 transition-colors hover:bg-white hover:text-ink"
                aria-label="Close edit event dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editError && (
              <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className={labelClass}>Title</label>
                <input
                  type="text"
                  value={editForm.title || ''}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={editForm.description || ''}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Venue</label>
                <input
                  type="text"
                  value={editForm.venue || ''}
                  onChange={(e) => setEditForm({ ...editForm, venue: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Capacity (Min{' '}
                  {editingEvent.inventory.heldSeats + editingEvent.inventory.bookedSeats})
                </label>
                <input
                  type="number"
                  min={editingEvent.inventory.heldSeats + editingEvent.inventory.bookedSeats}
                  value={editForm.capacity || ''}
                  onChange={(e) =>
                    setEditForm({ ...editForm, capacity: parseInt(e.target.value) || 0 })
                  }
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] text-ink/40">
                  Capacity cannot be reduced below current reservations (
                  {editingEvent.inventory.heldSeats + editingEvent.inventory.bookedSeats}).
                </p>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-ink/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="rounded-full border border-ink/10 bg-white px-4 py-2.5 text-sm font-semibold text-ink/60 transition-colors hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditing}
                  className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-ink-700 disabled:opacity-50"
                >
                  {isEditing && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE EVENT CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={!!deletingEvent}
        title="Delete Event?"
        message={`Are you sure you want to permanently delete '${deletingEvent?.title}'? This action cannot be undone.`}
        confirmText="Delete Event"
        cancelText="Cancel"
        isDangerous={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteEvent}
        onCancel={() => setDeletingEvent(null)}
      />
    </div>
  );
};
