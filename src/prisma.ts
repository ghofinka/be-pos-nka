import * as dotenv from "dotenv";
dotenv.config({ override: true });
import { PrismaClient } from "./generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is missing.");
}

const urlObj = new URL(connectionString);
const schema = urlObj.searchParams.get("schema") || "public";

const pool = new Pool({ 
  connectionString,
  options: `-c search_path=${schema}`
});
const adapter = new PrismaPg(pool, { schema });
export const prisma = new PrismaClient({ adapter });
