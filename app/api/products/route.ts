import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/db";
import { getCurrentOwner } from "@/app/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  description: z.string().trim().max(200).optional().default(""),
  robuxAmount: z.coerce.number().int().min(1).max(100000),
  price: z.coerce.number().int().min(100).max(100000000),
});

export async function GET() {
  const products = await prisma.product.findMany({ where: { deletedAt: null, active: true }, orderBy: { price: "asc" } });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const owner = await getCurrentOwner();
  if (!owner) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });

  const product = await prisma.product.create({
    data: { name: p.data.name, description: p.data.description || null, robuxAmount: p.data.robuxAmount, price: p.data.price },
  });
  return NextResponse.json({ ok: true, product }, { status: 201 });
}