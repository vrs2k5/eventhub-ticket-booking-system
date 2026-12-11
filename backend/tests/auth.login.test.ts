import {
  describe,
  it,
  expect,
  beforeEach,
  afterAll,
} from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import app from "../src/app";
import { prisma } from "../src/config/database";

const credentials = {
  email: "login@example.com",
  password: "SecurePass123",
};

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();

    await prisma.user.create({
      data: {
        name: "Login User",
        email: credentials.email,
        passwordHash: await bcrypt.hash(
          credentials.password,
          4
        ),
        role: "USER",
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("logs in with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send(credentials);

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(
      expect.any(String)
    );

    expect(response.body.user).toMatchObject({
      email: credentials.email,
      role: "USER",
    });
  });

  it("returns a valid signed JWT with an expiry", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send(credentials);

    expect(response.status).toBe(200);

    const payload = jwt.verify(
      response.body.token,
      process.env.JWT_SECRET!,
      { algorithms: ["HS256"] }
    ) as jwt.JwtPayload;

    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
    });

    expect(payload.sub).toBe(user!.id);
    expect(payload.role).toBe("USER");
    expect(payload.exp).toBeGreaterThan(
      Math.floor(Date.now() / 1000)
    );
  });

  it("rejects an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        ...credentials,
        password: "WrongPassword123",
      });

    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty("token");
  });

  it("rejects an unknown email address", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        ...credentials,
        email: "unknown@example.com",
      });

    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty("token");
  });

  it("rejects an invalid email format", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        ...credentials,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
  });

  it("rejects missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email });

    expect(response.status).toBe(400);
  });

  it("does not expose sensitive password fields", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send(credentials);

    expect(response.status).toBe(200);
    expect(response.body.user).not.toHaveProperty("password");
    expect(response.body.user).not.toHaveProperty("passwordHash");
  });
});
