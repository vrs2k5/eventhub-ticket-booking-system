import {
  describe,
  it,
  expect,
  beforeEach,
  afterAll,
} from "vitest";
import request from "supertest";
import app from "../src/app";
import { prisma } from "../src/config/database";
import { generateToken } from "../src/utils/jwt";

let adminToken: string;
let userToken: string;
let userId: string;
let eventId: string;

function validEvent() {
  return {
    eventCode: "EVT-001",
    name: "Technology Conference",
    venue: "Hyderabad",
    category: "Technology",
    dateTime: new Date(
      Date.now() + 86400000 * 30
    ).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 100,
  };
}

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Test Admin",
      email: "admin@example.com",
      passwordHash: "test-hash",
      role: "ADMIN",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Test User",
      email: "user@example.com",
      passwordHash: "test-hash",
      role: "USER",
    },
  });

  userId = user.id;

  adminToken = generateToken(admin.id, admin.role);
  userToken = generateToken(user.id, user.role);

  const event = await prisma.event.create({
    data: validEvent(),
  });

  eventId = event.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

function updateEvent(data: object, id = eventId) {
  return request(app)
    .put(`/api/events/${id}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send(data);
}

function deleteEvent(id = eventId) {
  return request(app)
    .delete(`/api/events/${id}`)
    .set("Authorization", `Bearer ${adminToken}`);
}

describe("PUT /api/events/:id", () => {
  it("allows an admin to update event details", async () => {
    const response = await updateEvent({
      name: "Updated Conference",
      venue: "Bangalore",
      ticketPrice: 750,
    });

    expect(response.status).toBe(200);
    expect(response.body.event.name)
      .toBe("Updated Conference");
    expect(response.body.event.venue)
      .toBe("Bangalore");
    expect(Number(response.body.event.ticketPrice))
      .toBe(750);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.name).toBe("Updated Conference");
  });

  it("preserves fields that are not updated", async () => {
    const response = await updateEvent({
      name: "New Name",
    });

    expect(response.status).toBe(200);
    expect(response.body.event.eventCode)
      .toBe("EVT-001");
    expect(response.body.event.seatsAvailable)
      .toBe(100);
  });

  it("requires authentication", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(401);
  });

  it("prevents normal users from updating events", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(403);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.name).toBe("Technology Conference");
  });

  it("returns 404 for nonexistent events", async () => {
    const response = await updateEvent(
      { name: "New Name" },
      "nonexistent-id"
    );

    expect(response.status).toBe(404);
  });

  it("rejects duplicate event codes", async () => {
    await prisma.event.create({
      data: {
        ...validEvent(),
        eventCode: "EVT-002",
      },
    });

    const response = await updateEvent({
      eventCode: "EVT-002",
    });

    expect(response.status).toBe(409);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.eventCode).toBe("EVT-001");
  });

  it("allows an event to retain its existing code", async () => {
    const response = await updateEvent({
      eventCode: "EVT-001",
      name: "Updated Name",
    });

    expect(response.status).toBe(200);
  });

  it("rejects negative ticket prices", async () => {
    const response = await updateEvent({
      ticketPrice: -100,
    });

    expect(response.status).toBe(400);
  });

  it("rejects invalid event dates", async () => {
    const response = await updateEvent({
      dateTime: "invalid-date",
    });

    expect(response.status).toBe(400);
  });

  it("rejects empty update requests", async () => {
    const response = await updateEvent({});

    expect(response.status).toBe(400);
  });

  it("rejects direct seat changes through event update", async () => {
    const response = await updateEvent({
      seatsAvailable: 500,
    });

    expect(response.status).toBe(400);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(100);
  });
});

describe("DELETE /api/events/:id", () => {
  it("allows an admin to delete an event", async () => {
    const response = await deleteEvent();

    expect(response.status).toBe(204);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event).toBeNull();
  });

  it("requires authentication", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`);

    expect(response.status).toBe(401);
  });

  it("prevents normal users from deleting events", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);

    expect(await prisma.event.count()).toBe(1);
  });

  it("returns 404 for nonexistent events", async () => {
    const response = await deleteEvent("nonexistent-id");

    expect(response.status).toBe(404);
  });

  it("protects events with existing bookings", async () => {
    await prisma.booking.create({
      data: {
        userId,
        eventId,
        tickets: 2,
        totalPrice: 1000,
        status: "CONFIRMED",
      },
    });

    const response = await deleteEvent();

    expect(response.status).toBe(409);
    expect(await prisma.event.count()).toBe(1);
    expect(await prisma.booking.count()).toBe(1);
  });
});
