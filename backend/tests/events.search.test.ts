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

const day = 86400000;

function eventDate(days: number) {
  return new Date(Date.now() + day * days);
}

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Test User",
      email: "user@example.com",
      passwordHash: "test-hash",
      role: "USER",
    },
  });

  token = generateToken(user.id, user.role);

  await prisma.event.createMany({
    data: [
      {
        eventCode: "EVT-001",
        name: "Technology Conference",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: eventDate(10),
        ticketPrice: 500,
        seatsAvailable: 100,
      },
      {
        eventCode: "EVT-002",
        name: "Music Festival",
        venue: "Bangalore",
        category: "Music",
        dateTime: eventDate(20),
        ticketPrice: 1000,
        seatsAvailable: 50,
      },
      {
        eventCode: "EVT-003",
        name: "Past Workshop",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: eventDate(-10),
        ticketPrice: 200,
        seatsAvailable: 20,
      },
      {
        eventCode: "EVT-004",
        name: "Art Exhibition",
        venue: "Hyderabad",
        category: "Art",
        dateTime: eventDate(5),
        ticketPrice: 300,
        seatsAvailable: 0,
      },
    ],
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

function getEvents() {
  return request(app)
    .get("/api/events")
    .set("Authorization", `Bearer ${token}`);
}

function searchEvents(filters: object) {
  return request(app)
    .get("/api/events/search")
    .set("Authorization", `Bearer ${token}`)
    .query(filters);
}

describe("GET /api/events", () => {
  it("requires authentication", async () => {
    const response = await request(app)
      .get("/api/events");

    expect(response.status).toBe(401);
  });

  it("returns only upcoming events", async () => {
    const response = await getEvents();

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(3);
    expect(
      response.body.events.map(
        (event: any) => event.eventCode
      )
    ).not.toContain("EVT-003");
  });

  it("sorts events by earliest date first", async () => {
    const response = await getEvents();

    expect(response.status).toBe(200);
    expect(
      response.body.events.map(
        (event: any) => event.eventCode
      )
    ).toEqual(["EVT-004", "EVT-001", "EVT-002"]);
  });

  it("includes sold-out upcoming events", async () => {
    const response = await getEvents();

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          eventCode: "EVT-004",
          seatsAvailable: 0,
        }),
      ])
    );
  });
});

describe("GET /api/events/search", () => {
  it("requires authentication", async () => {
    const response = await request(app)
      .get("/api/events/search");

    expect(response.status).toBe(401);
  });

  it("searches by name case-insensitively", async () => {
    const response = await searchEvents({
      name: "technology",
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode)
      .toBe("EVT-001");
  });

  it("filters by venue", async () => {
    const response = await searchEvents({
      venue: "hyderabad",
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("filters by category", async () => {
    const response = await searchEvents({
      category: "music",
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode)
      .toBe("EVT-002");
  });

  it("filters by inclusive price range", async () => {
    const response = await searchEvents({
      minPrice: 300,
      maxPrice: 500,
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("filters by date range", async () => {
    const response = await searchEvents({
      fromDate: eventDate(7).toISOString(),
      toDate: eventDate(15).toISOString(),
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode)
      .toBe("EVT-001");
  });

  it("combines multiple filters", async () => {
    const response = await searchEvents({
      venue: "Hyderabad",
      category: "Technology",
      maxPrice: 600,
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode)
      .toBe("EVT-001");
  });

  it("returns an empty array when no events match", async () => {
    const response = await searchEvents({
      name: "Nonexistent Event",
    });

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it("rejects negative prices", async () => {
    const response = await searchEvents({
      minPrice: -100,
    });

    expect(response.status).toBe(400);
  });

  it("rejects reversed price ranges", async () => {
    const response = await searchEvents({
      minPrice: 1000,
      maxPrice: 100,
    });

    expect(response.status).toBe(400);
  });

  it("rejects invalid dates", async () => {
    const response = await searchEvents({
      fromDate: "invalid-date",
    });

    expect(response.status).toBe(400);
  });

  it("rejects reversed date ranges", async () => {
    const response = await searchEvents({
      fromDate: eventDate(20).toISOString(),
      toDate: eventDate(5).toISOString(),
    });

    expect(response.status).toBe(400);
  });
});
