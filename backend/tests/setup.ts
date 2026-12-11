import dotenv from "dotenv";

const result = dotenv.config({
  path: ".env.test",
  override: true,
});

if (result.error) {
  throw new Error("Unable to load .env.test");
}

const databaseUrl = process.env.DATABASE_URL;

if (
  !databaseUrl ||
  new URL(databaseUrl).pathname !== "/event_booking_test"
) {
  throw new Error("Tests must use the isolated test database");
}
