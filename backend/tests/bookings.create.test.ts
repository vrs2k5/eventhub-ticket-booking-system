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

let token: string;
let secondToken: string;
let userId: string;
let eventId: string;

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Customer One",
      email: "user@example.com",
      passwordHash: "test-hash",
      role: "USER",
    },
  });

  const secondUser = await prisma.user.create({
    data: {
      name: "Customer Two",
      email: "second@example.com",
      passwordHash: "test-hash",
      role: "USER",
    },
  });

  userId = user.id;
  token = generateToken(user.id, user.role);

  secondToken = generateToken(
    secondUser.id,
    secondUser.role
  );

  const event = await prisma.event.create({
    data: {
      eventCode: "EVT-001",
      name: "Technology Conference",
      venue: "Hyderabad",
      category: "Technology",
      dateTime: new Date(
        Date.now() + 86400000 * 10
      ),
      ticketPrice: 500,
      seatsAvailable: 10,
    },
  });

  eventId = event.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

function book(
  tickets: unknown,
  id = eventId,
  authToken = token
) {
  return request(app)
    .post(`/api/events/${id}/book`)
    .set("Authorization", `Bearer ${authToken}`)
    .send({ tickets });
}

async function expectUnchanged() {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  expect(event?.seatsAvailable).toBe(10);
  expect(await prisma.booking.count()).toBe(0);
}

describe("POST /api/events/:id/book", () => {
  it("allows an authenticated user to book tickets", async () => {
    const response = await book(3);

    expect(response.status).toBe(201);

    expect(response.body.booking).toMatchObject({
      userId,
      eventId,
      tickets: 3,
      status: "CONFIRMED",
    });

    expect(response.body.booking.id)
      .toEqual(expect.any(String));

    expect(Number(response.body.booking.totalPrice))
      .toBe(1500);
  });

  it("deducts booked tickets from available seats", async () => {
    const response = await book(3);

    expect(response.status).toBe(201);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(7);
  });

  it("persists booking details in the database", async () => {
    const response = await book(2);

    expect(response.status).toBe(201);

    const booking = await prisma.booking.findUnique({
      where: { id: response.body.booking.id },
    });

    expect(booking).not.toBeNull();
    expect(booking?.userId).toBe(userId);
    expect(booking?.eventId).toBe(eventId);
    expect(booking?.tickets).toBe(2);
    expect(Number(booking?.totalPrice)).toBe(1000);
    expect(booking?.status).toBe("CONFIRMED");
    expect(booking?.bookedAt).toBeInstanceOf(Date);
  });

  it("requires authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);

    await expectUnchanged();
  });

  it("rejects zero tickets", async () => {
    const response = await book(0);

    expect(response.status).toBe(400);

    await expectUnchanged();
  });

  it("rejects negative tickets", async () => {
    const response = await book(-2);

    expect(response.status).toBe(400);

    await expectUnchanged();
  });

  it("rejects fractional tickets", async () => {
    const response = await book(2.5);

    expect(response.status).toBe(400);

    await expectUnchanged();
  });

  it("rejects string ticket quantities", async () => {
    const response = await book("3");

    expect(response.status).toBe(400);

    await expectUnchanged();
  });

  it("rejects missing ticket quantities", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);

    await expectUnchanged();
  });

  it("rejects booking more than available seats", async () => {
    const response = await book(11);

    expect(response.status).toBe(409);

    await expectUnchanged();
  });

  it("allows booking all remaining seats", async () => {
    const response = await book(10);

    expect(response.status).toBe(201);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(0);
  });

  it("rejects bookings for sold-out events", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: 0 },
    });

    const response = await book(1);

    expect(response.status).toBe(409);
    expect(await prisma.booking.count()).toBe(0);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(0);
  });

  it("rejects bookings for past events", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: {
        dateTime: new Date(Date.now() - 86400000),
      },
    });

    const response = await book(2);

    expect(response.status).toBe(409);

    await expectUnchanged();
  });

  it("returns 404 for nonexistent events", async () => {
    const response = await book(2, "nonexistent-id");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Event not found");

    await expectUnchanged();
  });

  it("preserves the original booking price after price changes", async () => {
    const response = await book(2);

    expect(response.status).toBe(201);

    await prisma.event.update({
      where: { id: eventId },
      data: { ticketPrice: 900 },
    });

    const booking = await prisma.booking.findUnique({
      where: { id: response.body.booking.id },
    });

    expect(Number(booking?.totalPrice)).toBe(1000);
  });

  it("prevents overbooking during concurrent requests", async () => {
    const responses = await Promise.all([
      book(7),
      book(7, eventId, secondToken),
    ]);

    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b);

    expect(statuses).toEqual([201, 409]);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(3);
    expect(await prisma.booking.count()).toBe(1);
  });

  it("supports concurrent bookings when enough seats exist", async () => {
    const responses = await Promise.all([
      book(3),
      book(4, eventId, secondToken),
    ]);

    expect(
      responses.map((response) => response.status)
    ).toEqual([201, 201]);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(event?.seatsAvailable).toBe(3);
    expect(await prisma.booking.count()).toBe(2);
  });
});
