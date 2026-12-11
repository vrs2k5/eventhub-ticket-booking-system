import { useState } from "react";
import type { FormEvent } from "react";
import { Search, RotateCcw } from "lucide-react";
import type { EventFilters } from "../types";

interface SearchFiltersProps {
  onSearch: (filters: EventFilters) => void;
  loading: boolean;
}

const emptyFilters = {
  name: "",
  venue: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  fromDate: "",
  toDate: "",
};

export default function SearchFilters({
  onSearch,
  loading,
}: SearchFiltersProps) {
  const [filters, setFilters] = useState(emptyFilters);

  function update(key: keyof typeof emptyFilters, value: string) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    onSearch({
      ...filters,
      fromDate: filters.fromDate
        ? new Date(filters.fromDate + "T00:00:00").toISOString()
        : undefined,
      toDate: filters.toDate
        ? new Date(filters.toDate + "T23:59:59.999").toISOString()
        : undefined,
    });
  }

  function reset() {
    setFilters(emptyFilters);
    onSearch({});
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 font-semibold text-slate-900">
        Find your next event
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {([
          ["name", "Event name", "Search events"],
          ["venue", "Venue", "Search location"],
          ["category", "Category", "Music, Tech, Sports..."],
        ] as const).map(([key, label, placeholder]) => (
          <label key={key} className="text-sm font-medium">
            {label}
            <input
              value={filters[key]}
              placeholder={placeholder}
              onChange={(e) => update(key, e.target.value)}
              className={inputClass}
            />
          </label>
        ))}

        {([
          ["minPrice", "Minimum price"],
          ["maxPrice", "Maximum price"],
        ] as const).map(([key, label]) => (
          <label key={key} className="text-sm font-medium">
            {label}
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters[key]}
              onChange={(e) => update(key, e.target.value)}
              className={inputClass}
              placeholder="Any"
            />
          </label>
        ))}

        {([
          ["fromDate", "From date"],
          ["toDate", "To date"],
        ] as const).map(([key, label]) => (
          <label key={key} className="text-sm font-medium">
            {label}
            <input
              type="date"
              value={filters[key]}
              onChange={(e) => update(key, e.target.value)}
              className={inputClass}
            />
          </label>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Search size={18} />
          Search events
        </button>

        <button
          type="button"
          onClick={reset}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </form>
  );
}
