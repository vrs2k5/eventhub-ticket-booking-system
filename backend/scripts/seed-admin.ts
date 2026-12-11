import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/database";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be configured"
    );
  }

  if (
    password.length < 12 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error(
      "Admin password must have at least 12 characters and at most 72 bytes"
    );
  }

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    if (existing.role !== "ADMIN") {
      throw new Error(
        "Email belongs to an existing non-admin account"
      );
    }

    console.log("Administrator already exists:", email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name: "Administrator",
      email,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Administrator created:", email);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
