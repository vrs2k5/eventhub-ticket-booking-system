import { useCurrentTime } from "../hooks/useCurrentTime";
import { useEffect, useState } from "react";
import {
  Ticket,
  CalendarDays,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  getMyBookings,
  cancelBooking,
} from "../api/bookings.api";
import type { Booking } from "../types";
import { formatDate, formatPrice } from "../utils/format";

export default function MyBookingsPage() {
  const now = useCurrentTime();
  const { session } = useAuth();
  const token = session?.token ?? "";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      setLoading(true);
      setError("");

      try {
        const result = await getMyBookings(token);

        if (active) {
          setBookings(result.bookings);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load bookings"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadBookings();

    return () => {
      active = false;
    };
  }, [token, refresh]);

  async function handleCancel(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setCancelling(id);
    setError("");
    setSuccess("");

    try {
      const result = await cancelBooking(id, token);

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id
            ? { ...booking, ...result.booking }
            : booking
        )
      );

      setSuccess("Booking cancelled successfully. Seats have been restored.");
      setRefresh((previous) => previous + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cancellation failed"
      );
    } finally {
      setCancelling(null);
    }
  }

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Bookings
          </h1>

          <p className="mt-2 text-slate-500">
            View and manage your event reservations.
          </p>
        </div>

        <button
          onClick={() => setRefresh((previous) => previous + 1)}
          disabled={loading || cancelling !== null}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Total bookings", bookings.length, "text-indigo-600"],
          ["Confirmed", confirmedCount, "text-green-600"],
          ["Cancelled", cancelledCount, "text-red-600"],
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
        <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </div>
      )}

      {loading && (
        <p role="status" className="py-8 text-center text-slate-500">
          Loading your bookings...
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Ticket
            size={48}
            className="mx-auto mb-4 text-slate-400"
          />

          <h2 className="text-xl font-semibold">
            No bookings yet
          </h2>

          <p className="mb-6 mt-2 text-slate-500">
            Discover upcoming events and book your first ticket.
          </p>

          <Link
            to="/events"
            className="inline-block rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white"
          >
            Explore events
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {bookings.map((booking) => {
          const event = booking.event;

          const isPast =
            !event ||
            new Date(event.dateTime).getTime() <= now;

          const canCancel =
            booking.status === "CONFIRMED" && !isPast;

          return (
            <article
              key={booking.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
                    {event?.category ?? "Event"}
                  </p>

                  <h2 className="text-xl font-bold text-slate-900">
                    {event?.name ?? "Event details unavailable"}
                  </h2>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    Booking ID: {booking.id}
                  </p>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  booking.status === "CONFIRMED"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {booking.status}
                </span>
              </div>

              <div className="my-5 grid gap-3 border-y border-slate-100 py-4 text-sm text-slate-600 sm:grid-cols-2">
                {event && (
                  <>
                    <div className="flex items-center gap-2">
                      <CalendarDays size={18} />
                      {formatDate(event.dateTime)}
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={18} />
                      {event.venue}
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2">
                  <Ticket size={18} />
                  {booking.tickets} ticket(s)
                </div>

                <div>
                  Booked on: {formatDate(booking.bookedAt)}
                </div>

                {booking.cancelledAt && (
                  <div>
                    Cancelled on: {formatDate(booking.cancelledAt)}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Original booking total
                  </p>

                  <p className="text-xl font-bold">
                    {formatPrice(booking.totalPrice)}
                  </p>
                </div>

                {canCancel ? (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancelling !== null || loading}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {cancelling === booking.id
                      ? "Cancelling..."
                      : "Cancel booking"}
                  </button>
                ) : (
                  <span className="text-sm text-slate-500">
                    {booking.status === "CANCELLED"
                      ? "Booking cancelled"
                      : "Cancellation unavailable"}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

