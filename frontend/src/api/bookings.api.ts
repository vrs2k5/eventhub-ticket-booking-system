import { apiRequest } from "./client";
import type { Booking } from "../types";

export function getMyBookings(token: string) {
  return apiRequest<{ bookings: Booking[] }>(
    "/bookings/me",
    {},
    token
  );
}

export function cancelBooking(
  id: string,
  token: string
) {
  return apiRequest<{ booking: Booking }>(
    `/bookings/${id}/cancel`,
    { method: "POST" },
    token
  );
}
