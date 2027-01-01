import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { prisma } from "@/app/lib/db";

const PAID_STATUSES = new Set(["PAID", "COMPLETED"]);

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });

  const serverKey = (process.env.MIDTRANS_SERVER_KEY ?? "").trim();
  if (!serverKey) return NextResponse.json({ error: "MIDTRANS_NOT_CONFIGURED" }, { status: 500 });

  const orderId = String(body.order_id ?? "");
  const statusCode = String(body.status_code ?? "");
  const grossAmount = String(body.gross_amount ?? "");
  const signature = String(body.signature_key ?? "");

  const expected = createHash("sha512").update(orderId + statusCode + grossAmount + serverKey).digest("hex");
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  const sigOk = sigBuf.length === expBuf.length && timingSafeEqual(sigBuf, expBuf);
  console.log("[midtrans-webhook]", orderId, statusCode, grossAmount, String(body.transaction_status ?? ""), "sig", sigOk, "keyLen", serverKey.length);
  if (!sigOk) return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });

  const order = await prisma.order.findFirst({ where: { orderNumber: orderId, deletedAt: null } });
  if (!order) return NextResponse.json({ ok: true, ignored: "ORDER_NOT_FOUND" });

  if (Math.round(Number(grossAmount)) !== order.price) {
    return NextResponse.json({ error: "AMOUNT_MISMATCH" }, { status: 400 });
  }

  const trx = String(body.transaction_status ?? "");
  const fraud = String(body.fraud_status ?? "");

  if (!PAID_STATUSES.has(order.status)) {
    if (trx === "settlement" || (trx === "capture" && (fraud === "accept" || fraud === ""))) {
      await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "PAID", paidAt: new Date() } });
    } else if (trx === "expire" || trx === "cancel" || trx === "deny") {
      const res = await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CANCELLED" } });
      if (res.count > 0 && order.itemId) {
        await prisma.limitedItem.update({ where: { id: order.itemId }, data: { stock: { increment: 1 } } }).catch(() => undefined);
      }
    }
  }

  return NextResponse.json({ ok: true });
}