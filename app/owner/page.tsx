import { prisma } from "@/app/lib/db";
import { OrderStatusButton } from "@/app/components/OrderStatusButton";

export const dynamic = "force-dynamic";

export default async function OwnerOverviewPage() {
  const [orders, pending, paid, completed] = await Promise.all([
    prisma.order.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 50, include: { user: { select: { email: true, name: true } } } }),
    prisma.order.count({ where: { deletedAt: null, status: "PENDING" } }),
    prisma.order.count({ where: { deletedAt: null, status: "PAID" } }),
    prisma.order.count({ where: { deletedAt: null, status: "COMPLETED" } }),
  ]);

  const stats = [
    { label: "Menunggu Bayar", value: pending, cls: "text-amber-700" },
    { label: "Sudah Dibayar", value: paid, cls: "text-blue-700" },
    { label: "Selesai", value: completed, cls: "text-emerald-700" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Overview Pesanan</h1>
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
        <p className="text-sm font-bold text-[#121518]">Pesanan terbaru</p>
        {orders.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#64748B]">Belum ada pesanan.</p>
        ) : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]">
              <tr><th className="py-2">Order</th><th>Produk</th><th>Buyer</th><th>Tujuan</th><th>Harga</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-semibold">{o.orderNumber}</td>
                  <td>{o.productName}</td>
                  <td>{o.user.email}</td>
                  <td>@{o.robloxUsername}</td>
                  <td>{o.price.toLocaleString("id-ID")} Rp</td>
                  <td className="font-semibold">{o.status}</td>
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