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
