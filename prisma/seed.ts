import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as bcrypt from "bcrypt";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const urlObj = new URL(connectionString!);
const schema = urlObj.searchParams.get("schema") || "public";

const pool = new Pool({
  connectionString,
  options: `-c search_path=${schema}`
});
const adapter = new PrismaPg(pool, { schema });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding started...");

  // Clean existing data
  await prisma.transactionItem.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed Users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const cashierPassword = await bcrypt.hash("cashier123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@pos.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const cashier = await prisma.user.create({
    data: {
      email: "cashier@pos.com",
      name: "Cashier User",
      password: cashierPassword,
      role: "CASHIER",
    },
  });

  console.log("Users seeded successfully:", { admin: admin.email, cashier: cashier.email });

  // Seed Products
  const products = [
    { name: "Organic Espresso Bean", price: 12.99, stock: 50 },
    { name: "Colombian Medium Roast", price: 14.50, stock: 40 },
    { name: "Cold Brew Cans (4-Pack)", price: 16.00, stock: 25 },
    { name: "Croissant", price: 3.50, stock: 15 },
    { name: "Chocolate Muffin", price: 4.00, stock: 20 },
    { name: "Caramel Latte", price: 5.50, stock: 30 },
    { name: "Iced Matcha Green Tea", price: 6.00, stock: 30 },
    { name: "Avocado Toast", price: 8.50, stock: 12 },
  ];

  for (const item of products) {
    await prisma.product.create({
      data: item,
    });
  }

  console.log(`Successfully seeded ${products.length} products.`);
  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
