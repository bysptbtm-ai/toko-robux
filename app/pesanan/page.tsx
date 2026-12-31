import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

const badge: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-blue-50 text-blue-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-rose-50 text-rose-600",
  FAILED: "bg-rose-50 text-rose-600",
};

export default async function PesananPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await prisma.order.findMany({ where: { userId: user.id, deletedAt: null }, orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Akun</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Pesanan Saya</h1>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-[13px] text-[#64748B]">
          Belum ada pesanan. <Link href="/" className="font-semibold text-[#2168E8]">Lihat katalog</Link>
        </p>
      ) : (
        <div className="space-y-2">
          {orders.map((o) => (
            <Link key={o.id} href={`/pesanan/${o.orderNumber}`} className="block rounded-2xl border border-[#E2E8F0] bg-white p-4 hover:border-[#2168E8]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-[#121518]">{o.orderNumber}</p>
                  <p className="text-[11px] text-[#64748B]">{o.productName} - {o.robuxAmount} R$ - @{o.robloxUsername}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-[#2168E8]">{o.price.toLocaleString("id-ID")} Rp</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge[o.status] ?? "bg-slate-100 text-slate-600"}`}>{o.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}