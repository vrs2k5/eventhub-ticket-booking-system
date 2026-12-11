import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { registerSchema } from "../validators/auth.validator";
import { registerUser } from "../services/auth.service";

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid registration details",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const user = await registerUser(result.data);

    return res.status(201).json({ user });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    console.error("Registration failed");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
