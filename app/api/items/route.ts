import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/db";
import { getCurrentOwner } from "@/app/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  description: z.string().trim().max(300).optional().default(""),
  imageUrl: z.string().trim().max(3000000).optional().default(""),
  price: z.coerce.number().int().min(0).max(100000000).optional().default(0),
  stock: z.coerce.number().int().min(0).max(1000000).optional().default(0),
  active: z.boolean().optional(),
});

export async function GET() {
  const items = await prisma.limitedItem.findMany({ where: { deletedAt: null, active: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const owner = await getCurrentOwner();
  if (!owner) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });

  const item = await prisma.limitedItem.create({ data: { name: p.data.name, description: p.data.description || null, imageUrl: p.data.imageUrl || null, price: p.data.price || null, stock: p.data.stock || 0, active: p.data.active ?? true } });
  return NextResponse.json({ ok: true, item }, { status: 201 });
}