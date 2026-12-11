import { MAX_SEAT_CAPACITY, MAX_BOOKING_TOTAL } from "../constants/booking.constants";
import { prisma } from "../config/database";
import { BusinessError } from "../utils/business-error";

export async function bookTickets(
  userId: string,
  eventId: string,
  tickets: number
) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.event.updateMany({
      where: {
        id: eventId,
        dateTime: {
          gt: new Date(),
        },
        seatsAvailable: {
          gte: tickets,
        },
      },
      data: {
        seatsAvailable: {
          decrement: tickets,
        },
      },
    });

    if (updated.count === 0) {
      const event = await tx.event.findUnique({
        where: { id: eventId },
      });

      if (!event) {
        throw new BusinessError(
          404,
          "Event not found"
        );
      }

      if (event.dateTime <= new Date()) {
        throw new BusinessError(
          409,
          "Cannot book tickets for past events"
        );
      }

      throw new BusinessError(
        409,
        "Insufficient available seats"
      );
    }

    const event = await tx.event.findUniqueOrThrow({
      where: { id: eventId },
    });

    const totalPrice = event.ticketPrice.mul(tickets);

    if (totalPrice.gt(MAX_BOOKING_TOTAL)) {
      throw new BusinessError(
        400,
        "Booking total exceeds supported amount"
      );
    }

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: "CONFIRMED",
      },
    });
  });
}

export async function findMyBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: true,
    },
    orderBy: [
      { bookedAt: "desc" },
      { id: "asc" },
    ],
  });
}

export async function cancelBooking(
  userId: string,
  bookingId: string
) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new BusinessError(404, "Booking not found");
    }

    if (booking.userId !== userId) {
      throw new BusinessError(
        403,
        "You can only cancel your own bookings"
      );
    }

    if (booking.status !== "CONFIRMED") {
      throw new BusinessError(
        409,
        "Booking is already cancelled"
      );
    }

    const restored = await tx.event.updateMany({
      where: {
        id: booking.eventId,
        dateTime: {
          gt: new Date(),
        },
        seatsAvailable: {
          lte: MAX_SEAT_CAPACITY - booking.tickets,
        },
      },
      data: {
        seatsAvailable: {
          increment: booking.tickets,
        },
      },
    });

    if (restored.count === 0) {
      throw new BusinessError(
        409,
        "Cannot cancel after the event starts or when seat capacity is exceeded"
      );
    }

    const cancelled = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    if (cancelled.count === 0) {
      throw new BusinessError(
        409,
        "Booking is already cancelled"
      );
    }

    return tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
    });
  });
}

