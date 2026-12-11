import { useCurrentTime } from "../hooks/useCurrentTime";
import { useState } from "react";
import {
  CalendarDays,
  MapPin,
  Ticket,
  Tag,
} from "lucide-react";
import type { Event } from "../types";
import { formatDate, formatPrice } from "../utils/format";

interface EventCardProps {
  event: Event;
  onBook: (id: string, tickets: number) => Promise<void>;
}

export default function EventCard({
  event,
  onBook,
}: EventCardProps) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const now = useCurrentTime();
  const soldOut = event.seatsAvailable === 0;
  const isPast = new Date(event.dateTime).getTime() <= now;

  const invalidQuantity =
    !Number.isInteger(tickets) ||
    tickets < 1 ||
    tickets > event.seatsAvailable;

  async function handleBooking() {
    setError("");
    setSuccess("");

    if (invalidQuantity || soldOut || isPast) return;

    setLoading(true);

    try {
      await onBook(event.id, tickets);
      setSuccess("Tickets booked successfully!");
      setTickets(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Booking failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-800 p-6 text-white">
        <div className="mb-5 flex items-center justify-between">
          <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
            <Tag size={14} />
            {event.category}
          </span>
          <Ticket size={32} />
        </div>

        <h2 className="text-xl font-bold">
          {event.name}
        </h2>

        <p className="mt-1 text-sm text-indigo-200">
          {event.eventCode}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays size={18} />
          {formatDate(event.dateTime)}
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin size={18} />
          {event.venue}
        </div>

        <div className="flex items-center justify-between border-y border-slate-100 py-4">
          <div>
            <p className="text-xs text-slate-500">
              Price per ticket
            </p>
            <p className="text-xl font-bold text-slate-900">
              {formatPrice(event.ticketPrice)}
            </p>
          </div>

          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            soldOut
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}>
            {soldOut
              ? "Sold out"
              : `${event.seatsAvailable} seats left`}
          </span>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <div className="mt-auto">
          {!soldOut && !isPast && (
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Number of tickets
                <input
                  type="number"
                  min={1}
                  max={event.seatsAvailable}
                  step={1}
                  value={Number.isNaN(tickets) ? "" : tickets}
                  onChange={(e) =>
                    setTickets(e.target.valueAsNumber)
                  }
                  disabled={loading}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>

              <p className="mt-2 text-sm text-slate-600">
                Total:{" "}
                <strong>
                  {invalidQuantity
                    ? "-"
                    : formatPrice(Number(event.ticketPrice) * tickets)}
                </strong>
              </p>
            </div>
          )}

          <button
            onClick={handleBooking}
            disabled={
              loading ||
              soldOut ||
              isPast ||
              invalidQuantity
            }
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
          >
            {loading
              ? "Booking..."
              : soldOut
              ? "Sold out"
              : isPast
              ? "Event ended"
              : "Book tickets"}
          </button>
        </div>
      </div>
    </article>
  );
}

