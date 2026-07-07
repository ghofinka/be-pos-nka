import "dotenv/config";
import app from "./app";
import { PrismaClient } from "./generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const PORT = process.env.PORT || 5000;

const connectionString = process.env.DATABASE_URL;
const urlObj = new URL(connectionString!);
const schema = urlObj.searchParams.get("schema") || "public";

const pool = new Pool({
  connectionString,
  options: `-c search_path=${schema}`
});
const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

async function startServer() {
  console.log("DB URL:", process.env.DATABASE_URL);
  try {
    // Check DB connection
    await prisma.$connect();
    console.log("Database connected successfully");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
