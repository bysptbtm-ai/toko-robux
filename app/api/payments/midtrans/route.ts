import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";

const QRIS = ["other_qris"];
const VA = ["bca_va", "bni_va", "bri_va", "permata_va", "echannel"];

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Silakan login dulu" }, { status: 401 });

  let body: { orderNumber?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const orderNumber = typeof body?.orderNumber === "string" ? body.orderNumber : "";
  if (!orderNumber) return NextResponse.json({ error: "INVALID_ORDER" }, { status: 400 });

  const order = await prisma.order.findFirst({ where: { orderNumber, userId: user.id, deletedAt: null } });
  if (!order) return NextResponse.json({ error: "NOT_FOUND", message: "Pesanan tidak ditemukan" }, { status: 404 });
  if (order.status !== "PENDING") return NextResponse.json({ error: "INVALID_STATUS", message: "Pesanan ini tidak bisa dibayar" }, { status: 409 });

  const serverKey = (process.env.MIDTRANS_SERVER_KEY ?? "").trim();
  const clientKey = (process.env.MIDTRANS_CLIENT_KEY ?? "").trim();
  const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";

  if (order.paymentUrl) {
    return NextResponse.json({ ok: true, token: order.paymentToken, redirectUrl: order.paymentUrl, clientKey, isProduction: isProd });
  }
  if (!serverKey) return NextResponse.json({ error: "MIDTRANS_NOT_CONFIGURED", message: "Server key Midtrans belum diisi" }, { status: 500 });

  const snapUrl = isProd ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions";
  const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const enabledPayments = order.payMethod === "qris" ? QRIS : order.payMethod === "va" ? VA : [...QRIS, ...VA];

  const payload = {
    transaction_details: { order_id: order.orderNumber, gross_amount: order.price },
    customer_details: { first_name: user.name, email: user.email },
    enabled_payments: enabledPayments,
    callbacks: { finish: `${appUrl}/pesanan/${order.orderNumber}` },
  };

  const res = await fetch(snapUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(serverKey + ":").toString("base64") },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => null)) as { redirect_url?: string; token?: string; error_messages?: string[] } | null;
  if (!res.ok || !data?.redirect_url) {
    return NextResponse.json({ error: "MIDTRANS_ERROR", message: data?.error_messages?.[0] ?? "Gagal membuat transaksi Midtrans" }, { status: 502 });
  }

  await prisma.order.update({ where: { id: order.id }, data: { midtransOrderId: order.orderNumber, paymentUrl: data.redirect_url, paymentToken: data.token ?? null } });
  return NextResponse.json({ ok: true, redirectUrl: data.redirect_url, token: data.token, clientKey, isProduction: isProd });
}