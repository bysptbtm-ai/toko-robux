/* eslint-disable @next/next/no-img-element */
import { prisma } from "@/app/lib/db";
import { OrderStatusButton } from "@/app/components/OrderStatusButton";
import { AutoRefresh } from "@/app/components/AutoRefresh";
import { syncPendingOrder } from "@/app/lib/midtrans-sync";

export const dynamic = "force-dynamic";

export default async function OwnerPesananPage() {
  const pending = await prisma.order.findMany({ where: { deletedAt: null, status: "PENDING" }, select: { id: true, orderNumber: true, status: true, itemId: true }, take: 25 });
  await Promise.all(pending.map((o) => syncPendingOrder(o)));

  const [orders, pendingCount, paid, completed] = await Promise.all([
    prisma.order.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { email: true, name: true } } } }),
    prisma.order.count({ where: { deletedAt: null, status: "PENDING" } }),
    prisma.order.count({ where: { deletedAt: null, status: "PAID" } }),
    prisma.order.count({ where: { deletedAt: null, status: "COMPLETED" } }),
  ]);

  const stats = [
    { label: "Menunggu Bayar", value: pendingCount, cls: "text-amber-700" },
    { label: "Sudah Dibayar", value: paid, cls: "text-blue-700" },
    { label: "Selesai", value: completed, cls: "text-emerald-700" },
  ];

  return (
    <div className="space-y-4">
      <AutoRefresh enabled={pendingCount > 0} intervalMs={10000} />
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[32px] font-bold text-[#121518]">Pesanan</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">Daftar pesanan masuk - Via Username.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
            <p className="text-[11px] text-[#64748B]">{s.label}</p>
            <p className={`mt-1 text-[24px] font-bold ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Pesanan Via Username</p>
        {orders.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#64748B]">Belum ada pesanan.</p>
        ) : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]">
              <tr><th className="py-2">Order</th><th>Foto</th><th>Buyer</th><th>Username Roblox</th><th>WhatsApp</th><th>Robux</th><th>Bayar</th><th>Harga</th><th>Status</th><th>Bukti</th><th>Waktu</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-semibold">{o.orderNumber}</td>
                  <td>{o.itemImage ? <img src={o.itemImage} alt={o.productName} className="h-10 w-10 rounded-lg border border-[#E2E8F0] object-contain" /> : "-"}</td>
                  <td>{o.user.email}</td>
                  <td>@{o.robloxUsername}</td>
                  <td>{o.waNumber ?? "-"}</td>
                  <td>{o.itemId ? "1 item" : `${o.robuxAmount} R$`}</td>
                  <td className="uppercase">{o.payMethod ?? "-"}</td>
                  <td>{o.price.toLocaleString("id-ID")} Rp</td>
                  <td className="font-semibold">{o.status}</td>
                  <td>{o.proofUrl ? "Ada" : "-"}</td>
                  <td>{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                  <td><OrderStatusButton id={o.id} status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}