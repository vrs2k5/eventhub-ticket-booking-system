import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator";
import { generateToken } from "../utils/jwt";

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

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    return null;
  }

  const token = generateToken(user.id, user.role);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
