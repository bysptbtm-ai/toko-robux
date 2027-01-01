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
}

main().then(() => prisma.$disconnect(), (e) => { console.error(e); prisma.$disconnect(); process.exit(1); });