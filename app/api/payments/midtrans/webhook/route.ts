import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { prisma } from "@/app/lib/db";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });

  const orderId = String(body.order_id ?? "");
  const statusCode = String(body.status_code ?? "");
  const grossAmount = String(body.gross_amount ?? "");
  const signature = String(body.signature_key ?? "");
  const serverKey = process.env.MIDTRANS_SERVER_KEY ?? "";

  const expected = createHash("sha512").update(orderId + statusCode + grossAmount + serverKey).digest("hex");
  if (!signature || signature !== expected) return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });

  const order = await prisma.order.findFirst({ where: { orderNumber: orderId, deletedAt: null } });
  if (!order) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const trx = String(body.transaction_status ?? "");
  if (trx === "capture" || trx === "settlement") {
    await prisma.order.update({ where: { id: order.id }, data: { status: "PAID", paidAt: new Date() } });
  } else if (trx === "expire" || trx === "cancel" || trx === "deny") {
    await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
  }

  return NextResponse.json({ ok: true });
}