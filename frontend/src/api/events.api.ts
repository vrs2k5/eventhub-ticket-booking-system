import { apiRequest } from "./client";

import type {
  Event,
  EventInput,
  EventFilters,
  Booking,
} from "../types";

export function getEvents(token: string) {
  return apiRequest<{ events: Event[] }>(
    "/events",
    {},
    token
  );
}

export function searchEvents(
  filters: EventFilters,
  token: string
) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value.trim() !== "") {
      params.set(key, value);
    }
  });

  return apiRequest<{ events: Event[] }>(
    `/events/search?${params.toString()}`,
    {},
    token
  );
}

export function createEvent(
  input: EventInput,
  token: string
) {
  return apiRequest<{ event: Event }>(
    "/events",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    token
  );
}

export function updateEvent(
  id: string,
  input: Partial<Omit<EventInput, "seatsAvailable">>,
  token: string
) {
  return apiRequest<{ event: Event }>(
    `/events/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
    token
  );
}

export function deleteEvent(id: string, token: string) {
  return apiRequest<void>(
    `/events/${id}`,
    { method: "DELETE" },
    token
  );
}

export function addSeats(
  id: string,
  seats: number,
  token: string
) {
  return apiRequest<{ event: Event }>(
    `/events/${id}/add-seats`,
    {
      method: "POST",
      body: JSON.stringify({ seats }),
    },
    token
  );
}

export function bookTickets(
  id: string,
  tickets: number,
  token: string
) {
  return apiRequest<{ booking: Booking }>(
    `/events/${id}/book`,
    {
      method: "POST",
      body: JSON.stringify({ tickets }),
    },
    token
  );
}
