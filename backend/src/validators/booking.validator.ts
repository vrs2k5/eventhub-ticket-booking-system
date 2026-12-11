import { MAX_SEAT_CAPACITY } from "../constants/booking.constants";
import { z } from "zod";

export const createBookingSchema = z.strictObject({
  tickets: z.number()
    .int()
    .positive()
    .max(MAX_SEAT_CAPACITY),
});

export type CreateBookingInput = z.infer<
  typeof createBookingSchema
>;

