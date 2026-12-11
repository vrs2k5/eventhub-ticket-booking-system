import { useEffect, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
  getEvents,
  searchEvents,
  bookTickets,
} from "../api/events.api";
import type { Event, EventFilters } from "../types";
import EventCard from "../components/EventCard";
import SearchFilters from "../components/SearchFilters";

export default function EventsPage() {
  const { session } = useAuth();
  const token = session?.token ?? "";

  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<EventFilters>({});
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setError("");

      try {
        const result = Object.keys(filters).length
          ? await searchEvents(filters, token)
          : await getEvents(token);

        if (active) setEvents(result.events);
      } catch (err) {
        if (active) {
          setEvents([]);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load events"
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
  }, [token, filters, refresh]);

  async function handleBooking(id: string, tickets: number) {
    await bookTickets(id, tickets, token);

    setEvents((previous) =>
      previous.map((event) =>
        event.id === id
          ? {
              ...event,
              seatsAvailable: Math.max(
                0,
                event.seatsAvailable - tickets
              ),
            }
          : event
      )
    );

    setRefresh((previous) => previous + 1);
  }

  return (
    <section>
      <div className="mb-8 rounded-2xl bg-slate-900 p-6 text-white sm:p-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-300">
          Discover experiences
        </p>

        <h1 className="text-3xl font-bold sm:text-4xl">
          Upcoming Events
        </h1>

        <p className="mt-3 text-slate-300">
          Explore exciting events and reserve your tickets today.
        </p>
      </div>

      <SearchFilters
        onSearch={setFilters}
        loading={loading}
      />

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {loading ? "Loading events..." : `${events.length} events found`}
        </h2>

        <button
          onClick={() => setRefresh((previous) => previous + 1)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p role="status" className="py-6 text-center text-slate-500">
          Fetching available events...
        </p>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CalendarDays
            size={48}
            className="mx-auto mb-4 text-slate-400"
          />
          <h3 className="text-xl font-semibold">
            No events found
          </h3>
          <p className="mt-2 text-slate-500">
            Try changing your search filters or check back later.
          </p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onBook={handleBooking}
          />
        ))}
      </div>
    </section>
  );
}
