import { MAX_SEAT_CAPACITY } from "../constants/booking.constants";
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
    .max(MAX_SEAT_CAPACITY),
});

export type CreateEventInput = z.infer<
  typeof createEventSchema
>;

const searchPrice = z.string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/)
  .transform(Number)
  .pipe(z.number().min(0).max(9999999999.99));

export const searchEventSchema = z.strictObject({
  name: z.string().trim().min(1).max(200).optional(),
  venue: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  minPrice: searchPrice.optional(),
  maxPrice: searchPrice.optional(),
  fromDate: z.iso.datetime({ offset: true }).optional(),
  toDate: z.iso.datetime({ offset: true }).optional(),
}).superRefine((data, ctx) => {
  if (
    data.minPrice !== undefined &&
    data.maxPrice !== undefined &&
    data.minPrice > data.maxPrice
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["maxPrice"],
      message: "Maximum price must not be less than minimum price",
    });
  }

  if (
    data.fromDate &&
    data.toDate &&
    new Date(data.fromDate) > new Date(data.toDate)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["toDate"],
      message: "End date must not be before start date",
    });
  }
});

export type SearchEventInput = z.infer<
  typeof searchEventSchema
>;

export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export type UpdateEventInput = z.infer<
  typeof updateEventSchema
>;

export const addSeatsSchema = z.strictObject({
  seats: z.number().int().positive().max(MAX_SEAT_CAPACITY),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;

