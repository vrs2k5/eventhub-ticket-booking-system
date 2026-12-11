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

    if (totalPrice.gt("999999999999.99")) {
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
