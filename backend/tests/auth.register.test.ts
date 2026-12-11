import {
  describe,
  it,
  expect,
  beforeEach,
  afterAll,
} from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app";
import { prisma } from "../src/config/database";

const validUser = {
  name: "Test User",
  email: "test@example.com",
  password: "SecurePass123",
};

describe("POST /api/auth/register", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("registers a user with valid details", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: validUser.name,
      email: validUser.email,
      role: "USER",
    });

    expect(response.body.user.id).toBeDefined();
  });

  it("stores a hashed password in the database", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(201);

    const user = await prisma.user.findUnique({
      where: { email: validUser.email },
    });

    expect(user).not.toBeNull();
    expect(user!.passwordHash).not.toBe(validUser.password);

    expect(
      await bcrypt.compare(validUser.password, user!.passwordHash)
    ).toBe(true);
  });

  it("does not expose the password or password hash", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.status).toBe(201);
    expect(response.body.user).not.toHaveProperty("password");
    expect(response.body.user).not.toHaveProperty("passwordHash");
  });

  it("rejects duplicate email addresses", async () => {
    const first = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(second.status).toBe(409);
    expect(await prisma.user.count()).toBe(1);
  });

  it("rejects an invalid email address", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  it("rejects a password shorter than eight characters", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  it("rejects missing required fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: validUser.email,
      });

    expect(response.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  it("prevents users from registering as administrators", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        role: "ADMIN",
      });

    expect(response.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });
});
