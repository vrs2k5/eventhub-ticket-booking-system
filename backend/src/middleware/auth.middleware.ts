import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../utils/jwt";

export const authenticate: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const token = match[1];
  const secret = getJwtSecret();

  try {
    const payload = jwt.verify(
      token,
      secret,
      { algorithms: ["HS256"] }
    );

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      payload.sub.trim().length === 0 ||
      typeof payload.exp !== "number" ||
      (payload.role !== "USER" &&
        payload.role !== "ADMIN")
    ) {
      res.status(401).json({
        message: "Invalid token claims",
      });
      return;
    }

    req.user = {
      id: payload.sub,
      role: payload.role,
    };
  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
    return;
  }

  next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!req.user) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  if (req.user.role !== "ADMIN") {
    res.status(403).json({
      message: "Administrator access required",
    });
    return;
  }

  next();
};
