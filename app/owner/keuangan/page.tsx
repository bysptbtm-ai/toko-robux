import { prisma } from "@/app/lib/db";

export const dynamic = "force-dynamic";

export default async function OwnerKeuanganPage() {
  const orders = await prisma.order.findMany({
    where: { deletedAt: null, status: { in: ["PAID", "COMPLETED"] } },
    orderBy: { paidAt: "desc" },
  });

  const total = orders.reduce((s, o) => s + o.price, 0);
  const byDay = new Map<string, number>();
  for (const o of orders) {
    const d = (o.paidAt ?? o.createdAt).toISOString().slice(0, 10);
    byDay.set(d, (byDay.get(d) ?? 0) + o.price);
  }
  const days = [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Keuangan</h1>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] text-[#64748B]">Total pemasukan</p>
          <p className="mt-1 text-[24px] font-bold text-emerald-700">{total.toLocaleString("id-ID")} Rp</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] text-[#64748B]">Transaksi dibayar</p>
          <p className="mt-1 text-[24px] font-bold text-[#121518]">{orders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] text-[#64748B]">Hari aktif</p>
          <p className="mt-1 text-[24px] font-bold text-[#121518]">{days.length}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Pemasukan per hari</p>
        {days.length === 0 ? <p className="mt-2 text-[13px] text-[#64748B]">Belum ada pemasukan.</p> : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]"><tr><th className="py-2">Tanggal</th><th>Total</th></tr></thead>
            <tbody>
              {days.map(([d, v]) => (
                <tr key={d} className="border-t border-[#E2E8F0]"><td className="py-2">{d}</td><td>{v.toLocaleString("id-ID")} Rp</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Transaksi terbaru</p>
        <table className="mt-3 w-full text-left text-[12px]">
          <thead className="text-[#64748B]"><tr><th className="py-2">Order</th><th>Produk</th><th>Nominal</th><th>Status</th></tr></thead>
          <tbody>
            {orders.slice(0, 50).map((o) => (
              <tr key={o.id} className="border-t border-[#E2E8F0]">
                <td className="py-2 font-semibold">{o.orderNumber}</td>
                <td>{o.productName}</td>
                <td>{o.price.toLocaleString("id-ID")} Rp</td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}