import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";

const schema = z.object({
  itemId: z.string().min(1),
  robloxUsername: z.string().trim().regex(/^[A-Za-z0-9_]{3,20}$/, "Username Roblox tidak valid (3-20)"),
  waNumber: z.string().trim().max(20).optional().default(""),
  payMethod: z.enum(["qris", "va"]).optional(),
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

  const item = await prisma.limitedItem.findFirst({ where: { id: p.data.itemId, deletedAt: null, active: true } });
  if (!item) return NextResponse.json({ error: "ITEM_NOT_FOUND", message: "Item tidak ditemukan" }, { status: 404 });
  if ((item.price ?? 0) <= 0) return NextResponse.json({ error: "ITEM_NO_PRICE", message: "Harga item belum diatur owner" }, { status: 400 });
  if (item.stock <= 0) return NextResponse.json({ error: "OUT_OF_STOCK", message: "Stok item habis" }, { status: 400 });

  try {
    const r = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [p.data.robloxUsername], excludeBannedUsers: true }),
    });
    const j = (await r.json()) as { data?: Array<{ id: number }> };
    if (!j.data?.[0]) return NextResponse.json({ error: "ROBLOX_USER_NOT_FOUND", message: "Username Roblox tidak ditemukan" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "ROBLOX_API_ERROR", message: "Gagal verifikasi username ke Roblox" }, { status: 502 });
  }

  const claim = await prisma.limitedItem.updateMany({ where: { id: item.id, stock: { gt: 0 } }, data: { stock: { decrement: 1 } } });
  if (claim.count === 0) return NextResponse.json({ error: "OUT_OF_STOCK", message: "Stok item habis" }, { status: 400 });

  const order = await prisma.order.create({
    data: { orderNumber: makeOrderNumber(), userId: user.id, itemId: item.id, itemImage: item.imageUrl ?? null, productName: item.name, robuxAmount: 0, price: item.price ?? 0, robloxUsername: p.data.robloxUsername, waNumber: p.data.waNumber || null, payMethod: p.data.payMethod ?? null, status: "PENDING" },
  });

  return NextResponse.json({ ok: true, order: { orderNumber: order.orderNumber, price: order.price } }, { status: 201 });
}