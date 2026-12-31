import Link from "next/link";
import { prisma } from "@/app/lib/db";
import { OrderStatusButton } from "@/app/components/OrderStatusButton";

export const dynamic = "force-dynamic";

export default async function OwnerPesananPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = await searchParams;
  const tab = params?.tab === "item" ? "item" : "username";

  const [orders, pending, paid, completed] = await Promise.all([
    prisma.order.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { email: true, name: true } } } }),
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
        <h1 className="mt-1 text-[32px] font-bold text-[#121518]">Pesanan</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">Daftar pesanan masuk - Via Username &amp; Item Limited.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/owner?tab=username" className={`rounded-full px-4 py-2 text-[12px] font-semibold ${tab === "username" ? "bg-[#0F254A] text-white" : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50"}`}>Via Username</Link>
        <Link href="/owner?tab=item" className={`rounded-full px-4 py-2 text-[12px] font-semibold ${tab === "item" ? "bg-[#0F254A] text-white" : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50"}`}>Item Limited</Link>
      </div>

      {tab === "username" ? (
        <>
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
                  <tr><th className="py-2">Order</th><th>Buyer</th><th>Username Roblox</th><th>Robux</th><th>Harga</th><th>Status</th><th>Waktu</th><th></th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t border-[#E2E8F0]">
                      <td className="py-2 font-semibold">{o.orderNumber}</td>
                      <td>{o.user.email}</td>
                      <td>@{o.robloxUsername}</td>
                      <td>{o.robuxAmount} R$</td>
                      <td>{o.price.toLocaleString("id-ID")} Rp</td>
                      <td className="font-semibold">{o.status}</td>
                      <td>{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                      <td><OrderStatusButton id={o.id} status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-sm font-bold text-[#121518]">Pesanan Item Limited</p>
          <p className="mt-3 text-[13px] text-[#64748B]">Belum ada pesanan item limited.</p>
        </div>
      )}
    </div>
  );
}