import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;
  if (!email || !password) throw new Error("OWNER_EMAIL / OWNER_PASSWORD belum di-set");

  const hash = await bcrypt.hash(password, 10);
  const owner = await prisma.user.upsert({
    where: { email },
    update: { role: "OWNER", passwordHash: hash },
    create: { email, name: "Owner", passwordHash: hash, role: "OWNER" },
  });
  console.log("OWNER ready:", owner.email);

  if ((await prisma.product.count()) === 0) {
    await prisma.product.createMany({
      data: [
        { name: "Robux 10", robuxAmount: 10, price: 1500, description: "Top up Robux 10" },
        { name: "Robux 100", robuxAmount: 100, price: 15000, description: "Top up Robux 100" },
        { name: "Robux 500", robuxAmount: 500, price: 75000, description: "Top up Robux 500" },
        { name: "Robux 1000", robuxAmount: 1000, price: 150000, description: "Top up Robux 1000" },
      ],
    });
    console.log("seed products: 4");
  }
}

main().then(() => prisma.$disconnect(), (e) => { console.error(e); prisma.$disconnect(); process.exit(1); });