import { z } from "zod";

export const createEventSchema = z.strictObject({
  eventCode: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  venue: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100),
  dateTime: z.iso.datetime({ offset: true }),
  ticketPrice: z.number()
    .min(0)
    .max(9999999999.99)
    .multipleOf(0.01),
  seatsAvailable: z.number()
    .int()
    .min(0)
    .max(2147483647),
});

export type CreateEventInput = z.infer<
  typeof createEventSchema
>;
