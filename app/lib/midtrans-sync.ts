import { prisma } from "./db";

export async function syncPendingOrder(order: { id: string; orderNumber: string; status: string; itemId?: string | null }) {
  if (order.status !== "PENDING") return;
  const serverKey = (process.env.MIDTRANS_SERVER_KEY ?? "").trim();
  if (!serverKey) return;
  const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const base = isProd ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";
  try {
    const res = await fetch(`${base}/v2/${encodeURIComponent(order.orderNumber)}/status`, {
      headers: { Authorization: "Basic " + Buffer.from(serverKey + ":").toString("base64"), Accept: "application/json" },
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { transaction_status?: string; fraud_status?: string } | null;
    const trx = String(data?.transaction_status ?? "");
    const fraud = String(data?.fraud_status ?? "");
    if (trx === "settlement" || (trx === "capture" && (fraud === "accept" || fraud === ""))) {
      await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "PAID", paidAt: new Date() } });
    } else if (trx === "expire" || trx === "cancel" || trx === "deny") {
      const r = await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CANCELLED" } });
      if (r.count > 0 && order.itemId) {
        await prisma.limitedItem.update({ where: { id: order.itemId }, data: { stock: { increment: 1 } } }).catch(() => undefined);
      }
    }
  } catch { /* abaikan */ }
}