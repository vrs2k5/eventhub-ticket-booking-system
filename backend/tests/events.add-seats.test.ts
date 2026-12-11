import { beforeEach, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";
import { prisma } from "../src/config/database";
import { generateToken } from "../src/utils/jwt";

describe("POST /api/events/:id/add-seats", () => {
  let eventId: string;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({
      data: {
        name: "Administrator",
        email: "admin@example.com",
        passwordHash: "test-hash",
        role: "ADMIN",
      },
    });

    const user = await prisma.user.create({
      data: {
        name: "Customer",
        email: "user@example.com",
        passwordHash: "test-hash",
        role: "USER",
      },
    });

    adminToken = generateToken(admin.id, admin.role);
    userToken = generateToken(user.id, user.role);

    const event = await prisma.event.create({
      data: {
        eventCode: "SEAT-001",
        name: "Music Festival",
        venue: "Hyderabad",
        category: "Music",
        dateTime: new Date(Date.now() + 864000000),
        ticketPrice: 500,
        seatsAvailable: 10,
      },
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function addSeats(seats: unknown, token = adminToken) {
    return request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats });
  }

  async function availableSeats() {
    const event = await prisma.event.findUniqueOrThrow({
      where: { id: eventId },
    });

    return event.seatsAvailable;
  }

  it("allows administrators to add seats", async () => {
    const response = await addSeats(5);

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(15);
    expect(await availableSeats()).toBe(15);
  });

  it("requires authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .send({ seats: 5 });

    expect(response.status).toBe(401);
    expect(await availableSeats()).toBe(10);
  });

  it("rejects regular users", async () => {
    const response = await addSeats(5, userToken);

    expect(response.status).toBe(403);
    expect(await availableSeats()).toBe(10);
  });

  it.each([0, -5, 2.5, "5", null])(
    "rejects invalid seat quantity %s",
    async (seats) => {
      const response = await addSeats(seats);

      expect(response.status).toBe(400);
      expect(await availableSeats()).toBe(10);
    }
  );

  it("rejects missing seat quantity", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({});

    expect(response.status).toBe(400);
    expect(await availableSeats()).toBe(10);
  });

  it("returns 404 for nonexistent events", async () => {
    const response = await request(app)
      .post("/api/events/nonexistent/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Event not found");
  });

  it("restores availability for sold-out events", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: 0 },
    });

    const response = await addSeats(5);

    expect(response.status).toBe(200);
    expect(await availableSeats()).toBe(5);
  });

  it("prevents integer overflow", async () => {
    const response = await addSeats(2147483647);

    expect(response.status).toBe(409);
    expect(await availableSeats()).toBe(10);
  });

  it("supports concurrent seat additions", async () => {
    const responses = await Promise.all([
      addSeats(5),
      addSeats(7),
    ]);

    expect(responses.map((r) => r.status)).toEqual([200, 200]);
    expect(await availableSeats()).toBe(22);
  });
});
