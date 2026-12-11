import { prisma } from "../config/database";
import type {
  CreateEventInput,
} from "../validators/event.validator";

export async function createEvent(input: CreateEventInput) {
  return prisma.event.create({
    data: {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: new Date(input.dateTime),
      ticketPrice: input.ticketPrice,
      seatsAvailable: input.seatsAvailable,
    },
  });
}

import type { Prisma } from "@prisma/client";
import type {
  SearchEventInput,
} from "../validators/event.validator";

export async function findUpcomingEvents(
  filters: SearchEventInput = {}
) {
  const now = new Date();

  const where: Prisma.EventWhereInput = {
    dateTime: {
      gt: now,
    },
  };

  if (filters.name) {
    where.name = {
      contains: filters.name,
      mode: "insensitive",
    };
  }

  if (filters.venue) {
    where.venue = {
      contains: filters.venue,
      mode: "insensitive",
    };
  }

  if (filters.category) {
    where.category = {
      equals: filters.category,
      mode: "insensitive",
    };
  }

  if (
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  ) {
    where.ticketPrice = {
      gte: filters.minPrice,
      lte: filters.maxPrice,
    };
  }

  if (filters.fromDate || filters.toDate) {
    where.dateTime = {
      gt: now,
      gte: filters.fromDate
        ? new Date(filters.fromDate)
        : undefined,
      lte: filters.toDate
        ? new Date(filters.toDate)
        : undefined,
    };
  }

  return prisma.event.findMany({
    where,
    orderBy: [
      { dateTime: "asc" },
      { id: "asc" },
    ],
  });
}

import type {
  UpdateEventInput,
} from "../validators/event.validator";

export async function updateEvent(
  id: string,
  input: UpdateEventInput
) {
  const { dateTime, ...fields } = input;

  return prisma.event.update({
    where: { id },
    data: {
      ...fields,
      ...(dateTime !== undefined
        ? { dateTime: new Date(dateTime) }
        : {}),
    },
  });
}

export async function deleteEvent(id: string) {
  return prisma.event.delete({
    where: { id },
  });
}
