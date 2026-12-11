import { beforeEach, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";
import { prisma } from "../src/config/database";
import { generateToken } from "../src/utils/jwt";

describe("Booking history and cancellation", () => {
  let userId: string;
  let otherUserId: string;
  let userToken: string;
  let otherToken: string;
  let eventId: string;
  let bookingId: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const user = await prisma.user.create({
      data: {
        name: "Customer One",
        email: "one@example.com",
        passwordHash: "test-hash",
        role: "USER",
      },
    });

    const otherUser = await prisma.user.create({
      data: {
        name: "Customer Two",
        email: "two@example.com",
        passwordHash: "test-hash",
        role: "USER",
      },
    });

    userId = user.id;
    otherUserId = otherUser.id;
    userToken = generateToken(user.id, user.role);
    otherToken = generateToken(otherUser.id, otherUser.role);

    const event = await prisma.event.create({
      data: {
        eventCode: "CANCEL-001",
        name: "Music Festival",
        venue: "Hyderabad",
        category: "Music",
        dateTime: new Date(Date.now() + 864000000),
        ticketPrice: 500,
        seatsAvailable: 7,
      },
    });

    eventId = event.id;

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        tickets: 3,
        totalPrice: 1500,
        status: "CONFIRMED",
      },
    });

    bookingId = booking.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function cancel(token = userToken, id = bookingId) {
    return request(app)
      .post(`/api/bookings/${id}/cancel`)
      .set("Authorization", `Bearer ${token}`);
  }

  async function availableSeats() {
    const event = await prisma.event.findUniqueOrThrow({
      where: { id: eventId },
    });

    return event.seatsAvailable;
  }

  describe("GET /api/bookings/me", () => {
    it("requires authentication", async () => {
      const response = await request(app)
        .get("/api/bookings/me");

      expect(response.status).toBe(401);
    });

    it("returns the authenticated user's bookings", async () => {
      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.bookings).toHaveLength(1);
      expect(response.body.bookings[0].id).toBe(bookingId);
      expect(response.body.bookings[0].userId).toBe(userId);
    });

    it("includes event information", async () => {
      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.bookings[0].event.name)
        .toBe("Music Festival");
    });

    it("does not expose another user's bookings", async () => {
      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${otherToken}`);

      expect(response.status).toBe(200);
      expect(response.body.bookings).toEqual([]);
    });

    it("includes cancelled bookings in history", async () => {
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
        },
      });

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.bookings[0].status)
        .toBe("CANCELLED");
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("allows owners to cancel their bookings", async () => {
      const response = await cancel();

      expect(response.status).toBe(200);
      expect(response.body.booking.status).toBe("CANCELLED");
    });

    it("restores the exact number of booked seats", async () => {
      const response = await cancel();

      expect(response.status).toBe(200);
      expect(await availableSeats()).toBe(10);
    });

    it("persists cancellation status and timestamp", async () => {
      const response = await cancel();

      expect(response.status).toBe(200);

      const booking = await prisma.booking.findUniqueOrThrow({
        where: { id: bookingId },
      });

      expect(booking.status).toBe("CANCELLED");
      expect(booking.cancelledAt).toBeInstanceOf(Date);
    });

    it("requires authentication", async () => {
      const response = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`);

      expect(response.status).toBe(401);
      expect(await availableSeats()).toBe(7);
    });

    it("rejects cancellation by another user", async () => {
      const response = await cancel(otherToken);

      expect(response.status).toBe(403);
      expect(await availableSeats()).toBe(7);
    });

    it("returns 404 for nonexistent bookings", async () => {
      const response = await cancel(userToken, "nonexistent");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Booking not found");
    });

    it("prevents duplicate cancellation", async () => {
      const first = await cancel();
      const second = await cancel();

      expect(first.status).toBe(200);
      expect(second.status).toBe(409);
      expect(await availableSeats()).toBe(10);
    });

    it("rejects cancellation after the event starts", async () => {
      await prisma.event.update({
        where: { id: eventId },
        data: {
          dateTime: new Date(Date.now() - 86400000),
        },
      });

      const response = await cancel();

      expect(response.status).toBe(409);
      expect(await availableSeats()).toBe(7);

      const booking = await prisma.booking.findUniqueOrThrow({
        where: { id: bookingId },
      });

      expect(booking.status).toBe("CONFIRMED");
    });

    it("prevents concurrent double cancellation", async () => {
      const responses = await Promise.all([
        cancel(),
        cancel(),
      ]);

      const statuses = responses
        .map((response) => response.status)
        .sort((a, b) => a - b);

      expect(statuses).toEqual([200, 409]);
      expect(await availableSeats()).toBe(10);
    });

    it("preserves the original booking amount", async () => {
      const response = await cancel();

      expect(response.status).toBe(200);
      expect(Number(response.body.booking.totalPrice))
        .toBe(1500);
      expect(response.body.booking.tickets).toBe(3);
    });
  });
});
