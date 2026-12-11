import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import {
  authenticate,
  requireAdmin,
} from "../src/middleware/auth.middleware";

const app = express();

app.get("/protected", authenticate, (_req, res) => {
  res.status(200).json({ message: "Authorized" });
});

app.get(
  "/admin",
  authenticate,
  requireAdmin,
  (_req, res) => {
    res.status(200).json({ message: "Admin authorized" });
  }
);

function createToken(
  role: "USER" | "ADMIN" = "USER",
  expiresIn = 3600,
  secret = process.env.JWT_SECRET!
) {
  return jwt.sign(
    { role },
    secret,
    {
      subject: "test-user-id",
      algorithm: "HS256",
      expiresIn,
    }
  );
}

describe("Authentication middleware", () => {
  it("rejects requests without a token", async () => {
    const response = await request(app)
      .get("/protected");

    expect(response.status).toBe(401);
  });

  it("rejects malformed tokens", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("rejects expired tokens", async () => {
    const token = createToken("USER", -60);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
  });

  it("rejects tokens signed with a different secret", async () => {
    const token = createToken(
      "USER",
      3600,
      "different-secret"
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
  });

  it("allows requests with a valid token", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(200);
  });

  it("rejects unsupported authorization schemes", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Basic ${createToken()}`);

    expect(response.status).toBe(401);
  });

  it("rejects tokens without a user identifier", async () => {
    const token = jwt.sign(
      { role: "USER" },
      process.env.JWT_SECRET!,
      { algorithm: "HS256", expiresIn: "1h" }
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
  });

  it("rejects tokens containing an invalid role", async () => {
    const token = jwt.sign(
      { role: "SUPERADMIN" },
      process.env.JWT_SECRET!,
      {
        subject: "test-user-id",
        algorithm: "HS256",
        expiresIn: "1h",
      }
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
  });
});

describe("Admin authorization middleware", () => {
  it("rejects unauthenticated admin requests", async () => {
    const response = await request(app)
      .get("/admin");

    expect(response.status).toBe(401);
  });

  it("prevents normal users from accessing admin routes", async () => {
    const response = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${createToken("USER")}`);

    expect(response.status).toBe(403);
  });

  it("allows administrators to access admin routes", async () => {
    const response = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${createToken("ADMIN")}`);

    expect(response.status).toBe(200);
  });
});
