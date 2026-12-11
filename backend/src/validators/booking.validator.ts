import { z } from "zod";

export const createBookingSchema = z.strictObject({
  tickets: z.number()
    .int()
    .positive()
    .max(2147483647),
});

export type CreateBookingInput = z.infer<
  typeof createBookingSchema
>;
