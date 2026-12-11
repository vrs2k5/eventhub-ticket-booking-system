import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import {
  createEventSchema,
} from "../validators/event.validator";
import {
  createEvent,
} from "../services/event.service";

export async function createEventHandler(
  req: Request,
  res: Response
) {
  const result = createEventSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid event details",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const event = await createEvent(result.data);

    return res.status(201).json({ event });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    console.error("Event creation failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

import {
  searchEventSchema,
} from "../validators/event.validator";
import {
  findUpcomingEvents,
} from "../services/event.service";

export async function listEventsHandler(
  _req: Request,
  res: Response
) {
  try {
    const events = await findUpcomingEvents();

    return res.status(200).json({ events });
  } catch {
    console.error("Event listing failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

export async function searchEventsHandler(
  req: Request,
  res: Response
) {
  const result = searchEventSchema.safeParse(req.query);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid search filters",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const events = await findUpcomingEvents(result.data);

    return res.status(200).json({ events });
  } catch {
    console.error("Event search failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

import {
  updateEventSchema,
} from "../validators/event.validator";

import {
  updateEvent,
  deleteEvent,
} from "../services/event.service";

export async function updateEventHandler(
  req: Request,
  res: Response
) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  const result = updateEventSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid event details",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const event = await updateEvent(id, result.data);

    return res.status(200).json({ event });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2025") {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      if (error.code === "P2002") {
        return res.status(409).json({
          message: "Event code already exists",
        });
      }
    }

    console.error("Event update failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

export async function deleteEventHandler(
  req: Request,
  res: Response
) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  try {
    await deleteEvent(id);

    return res.status(204).send();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2025") {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      if (error.code === "P2003") {
        return res.status(409).json({
          message: "Cannot delete an event with existing bookings",
        });
      }
    }

    console.error("Event deletion failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

import { addSeatsSchema } from "../validators/event.validator";
import { addEventSeats } from "../services/event.service";
import { BusinessError } from "../utils/business-error";

export async function addSeatsHandler(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  const result = addSeatsSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid seat quantity",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const event = await addEventSeats(id, result.data.seats);

    return res.status(200).json({ event });
  } catch (error) {
    if (error instanceof BusinessError) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    console.error("Seat addition failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
