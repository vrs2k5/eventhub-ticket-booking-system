import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
}

export function generateToken(userId: string, role: Role): string {
  return jwt.sign(
    { role },
    getJwtSecret(),
    {
      subject: userId,
      algorithm: "HS256",
      expiresIn: "1h",
    }
  );
}
