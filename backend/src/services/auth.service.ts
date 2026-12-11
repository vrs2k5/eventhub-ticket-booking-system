import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import type { RegisterInput } from "../validators/auth.validator";

const SALT_ROUNDS = 12;

export async function registerUser(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: "USER",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}
