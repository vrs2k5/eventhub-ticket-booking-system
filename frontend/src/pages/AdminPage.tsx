import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Ticket,
  CalendarDays,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} from "../api/events.api";
import type { Event, EventInput } from "../types";
import { formatDate, formatPrice } from "../utils/format";
import EventForm from "../components/EventForm";

export default function AdminPage() {
  const { session } = useAuth();
  const token = session?.token ?? "";

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Event | undefined>();

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setError("");

      try {
        const result = await getEvents(token);

        if (active) setEvents(result.events);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load events"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadEvents();

    return () => {
      active = false;
    };
  }, [token, refresh]);

  function reload() {
    setRefresh((previous) => previous + 1);
  }

  function openCreate() {
    setEditing(undefined);
    setShowForm(true);
    setSuccess("");
    setError("");
  }

  function openEdit(event: Event) {
    setEditing(event);
    setShowForm(true);
    setSuccess("");
    setError("");
  }

  async function handleSave(input: EventInput) {
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      if (editing) {
        const { seatsAvailable, ...changes } = input;
        void seatsAvailable;

        await updateEvent(editing.id, changes, token);
        setSuccess("Event updated successfully.");
      } else {
        await createEvent(input, token);
        setSuccess("Event created successfully.");
      }

      setShowForm(false);
      setEditing(undefined);
      reload();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(event: Event) {
    if (!window.confirm(`Delete "${event.name}"?`)) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await deleteEvent(event.id, token);
      setSuccess("Event deleted successfully.");
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete event"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleAddSeats(event: Event) {
    const input = window.prompt(
      `How many seats should be added to "${event.name}"?`,
      "10"
    );

    if (input === null) return;

    const seats = Number(input);

    setError("");
    setSuccess("");

    if (
      !Number.isInteger(seats) ||
      seats <= 0 ||
      seats > 2147483647
    ) {
      setError("Enter a valid positive whole number of seats.");
      return;
    }

    setBusy(true);

    try {
      await addSeats(event.id, seats, token);
      setSuccess(`${seats} seats added successfully.`);
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to add seats"
      );
    } finally {
      setBusy(false);
    }
  }

  const totalSeats = events.reduce(
    (total, event) => total + event.seatsAvailable,
    0
  );

  const soldOut = events.filter(
    (event) => event.seatsAvailable === 0
  ).length;

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage events, ticket prices and seat availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={reload}
            disabled={loading || busy}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            disabled={busy || showForm}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus size={20} />
            Create event
          </button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Upcoming events", events.length, "text-indigo-600"],
          ["Available seats", totalSeats, "text-green-600"],
          ["Sold-out events", soldOut, "text-red-600"],
        ].map(([label, value, color]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">
              {label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </p>
      )}

      {showForm && (
        <EventForm
          key={editing?.id ?? "new"}
          event={editing}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditing(undefined);
          }}
        />
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold">
            Manage upcoming events
          </h2>
        </div>

        {loading ? (
          <p role="status" className="p-8 text-center text-slate-500">
            Loading events...
          </p>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays
              size={48}
              className="mx-auto mb-4 text-slate-400"
            />
            <h3 className="text-lg font-semibold">
              No upcoming events
            </h3>
            <p className="mt-2 text-slate-500">
              Create your first event to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {[
                    "Event",
                    "Date and venue",
                    "Price",
                    "Seats",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="whitespace-nowrap px-5 py-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold">
                        {event.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {event.eventCode} - {event.category}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p>{formatDate(event.dateTime)}</p>
                      <p className="text-xs text-slate-500">
                        {event.venue}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium">
                      {formatPrice(event.ticketPrice)}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        event.seatsAvailable > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {event.seatsAvailable}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => openEdit(event)}
                          disabled={busy || showForm}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 hover:bg-indigo-50 disabled:opacity-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleAddSeats(event)}
                          disabled={busy || showForm}
                          className="flex items-center gap-1 rounded-lg border border-green-200 px-3 py-2 text-green-700 hover:bg-green-50 disabled:opacity-50"
                        >
                          <Ticket size={14} />
                          Add seats
                        </button>

                        <button
                          onClick={() => handleDelete(event)}
                          disabled={busy || showForm}
                          className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
