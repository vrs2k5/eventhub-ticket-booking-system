import type { RequestHandler } from "express";

export const authenticate: RequestHandler = (_req, res) => {
  res.status(501).json({ message: "Not implemented" });
};

export const requireAdmin: RequestHandler = (_req, res) => {
  res.status(501).json({ message: "Not implemented" });
};
