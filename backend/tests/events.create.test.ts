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

function validEvent() {
  return {
    eventCode: "EVT-001",
    name: "Technology Conference",
    venue: "Hyderabad Convention Centre",
    category: "Technology",
    dateTime: new Date(
      Date.now() + 86400000 * 30
    ).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 100,
  };
}

describe("POST /api/events", () => {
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

    adminToken = generateToken(admin.id, admin.role);
    userToken = generateToken(user.id, user.role);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function createEvent(data: object) {
    return request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(data);
  }

  it("allows an admin to create an event", async () => {
    const response = await createEvent(validEvent());

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      eventCode: "EVT-001",
      name: "Technology Conference",
      seatsAvailable: 100,
    });
    expect(response.body.event.id).toEqual(
      expect.any(String)
    );
  });

  it("persists the event in the database", async () => {
    const response = await createEvent(validEvent());

    expect(response.status).toBe(201);

    const event = await prisma.event.findUnique({
      where: { eventCode: "EVT-001" },
    });

    expect(event).not.toBeNull();
    expect(event?.seatsAvailable).toBe(100);
    expect(Number(event?.ticketPrice)).toBe(500);
  });

  it("rejects unauthenticated requests", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent());

    expect(response.status).toBe(401);
  });

  it("prevents normal users from creating events", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent());

    expect(response.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects duplicate event codes", async () => {
    const first = await createEvent(validEvent());
    expect(first.status).toBe(201);

    const second = await createEvent(validEvent());

    expect(second.status).toBe(409);
    expect(await prisma.event.count()).toBe(1);
  });

  it("rejects missing required fields", async () => {
    const response = await createEvent({
      eventCode: "EVT-001",
    });

    expect(response.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects negative ticket prices", async () => {
    const response = await createEvent({
      ...validEvent(),
      ticketPrice: -500,
    });

    expect(response.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects negative seat counts", async () => {
    const response = await createEvent({
      ...validEvent(),
      seatsAvailable: -10,
    });

    expect(response.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects fractional seat counts", async () => {
    const response = await createEvent({
      ...validEvent(),
      seatsAvailable: 10.5,
    });

    expect(response.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects invalid event dates", async () => {
    const response = await createEvent({
      ...validEvent(),
      dateTime: "invalid-date",
    });

    expect(response.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });
});
