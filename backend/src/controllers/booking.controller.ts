import type { Request, Response } from "express";
import {
  createBookingSchema,
} from "../validators/booking.validator";
import {
  bookTickets,
} from "../services/booking.service";
import {
  BusinessError,
} from "../utils/business-error";

export async function bookTicketsHandler(
  req: Request,
  res: Response
) {
  const eventId = req.params.id;

  if (typeof eventId !== "string") {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const result = createBookingSchema.safeParse(
    req.body
  );

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid ticket quantity",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const booking = await bookTickets(
      req.user.id,
      eventId,
      result.data.tickets
    );

    return res.status(201).json({ booking });
  } catch (error) {
    if (error instanceof BusinessError) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    console.error("Ticket booking failed:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

