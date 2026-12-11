import { useState } from "react";
import type { FormEvent } from "react";
import type { Event, EventInput } from "../types";

interface EventFormProps {
  event?: Event;
  onSave: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

export default function EventForm({
  event,
  onSave,
  onCancel,
}: EventFormProps) {
  const [form, setForm] = useState({
    eventCode: event?.eventCode ?? "",
    name: event?.name ?? "",
    venue: event?.venue ?? "",
    category: event?.category ?? "",
    dateTime: event ? toLocalDateTime(event.dateTime) : "",
    ticketPrice: event?.ticketPrice ?? "",
    seatsAvailable: String(event?.seatsAvailable ?? ""),
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(key: keyof typeof form, value: string) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onSave({
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save event"
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="mb-5 text-xl font-bold">
        {event ? "Edit event" : "Create new event"}
      </h2>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {([
          ["eventCode", "Event code", "EVT-001", 50],
          ["name", "Event name", "Music Festival", 200],
          ["venue", "Venue", "Hyderabad", 200],
          ["category", "Category", "Music", 100],
        ] as const).map(([key, label, placeholder, maxLength]) => (
          <label key={key} className="text-sm font-medium">
            {label}
            <input
              value={form[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              required
              className={inputClass}
            />
          </label>
        ))}

        <label className="text-sm font-medium">
          Event date and time
          <input
            type="datetime-local"
            value={form.dateTime}
            onChange={(e) => update("dateTime", e.target.value)}
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium">
          Ticket price (INR)
          <input
            type="number"
            min="0"
            max="9999999999.99"
            step="0.01"
            value={form.ticketPrice}
            onChange={(e) => update("ticketPrice", e.target.value)}
            required
            className={inputClass}
          />
        </label>

        {!event && (
          <label className="text-sm font-medium">
            Available seats
            <input
              type="number"
              min="0"
              max="2147483647"
              step="1"
              value={form.seatsAvailable}
              onChange={(e) => update("seatsAvailable", e.target.value)}
              required
              className={inputClass}
            />
          </label>
        )}
      </div>

      {event && (
        <p className="mt-4 text-sm text-slate-500">
          Use the Add seats action to increase ticket availability.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading
            ? "Saving..."
            : event
            ? "Save changes"
            : "Create event"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-lg border border-slate-300 px-5 py-3"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
