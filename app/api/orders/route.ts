import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";

const schema = z.object({
  productId: z.string().min(1),
  robloxUsername: z.string().trim().regex(/^[A-Za-z0-9_]{3,20}$/, "Username Roblox tidak valid (3-20 huruf/angka/_)"),
});

function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `TRX-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Silakan login dulu" }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });

  const product = await prisma.product.findFirst({ where: { id: p.data.productId, deletedAt: null, active: true } });
  if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND", message: "Produk tidak ditemukan" }, { status: 404 });

  // External API publik: validasi username Roblox
  let robloxUser: { id: number; name: string } | null = null;
  try {
    const r = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [p.data.robloxUsername], excludeBannedUsers: true }),
    });
    const j = (await r.json()) as { data?: Array<{ id: number; name: string }> };
    robloxUser = j.data?.[0] ?? null;
  } catch {
    return NextResponse.json({ error: "ROBLOX_API_ERROR", message: "Gagal verifikasi username ke Roblox" }, { status: 502 });
  }
  if (!robloxUser) return NextResponse.json({ error: "ROBLOX_USER_NOT_FOUND", message: "Username Roblox tidak ditemukan" }, { status: 400 });

  const order = await prisma.order.create({
    data: {
      orderNumber: makeOrderNumber(),
      userId: user.id,
      productId: product.id,
      productName: product.name,
      robuxAmount: product.robuxAmount,
      price: product.price,
      robloxUsername: p.data.robloxUsername,
      status: "PENDING",
    },
  });

  return NextResponse.json({ ok: true, order: { orderNumber: order.orderNumber, status: order.status, price: order.price } }, { status: 201 });
}