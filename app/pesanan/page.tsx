import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";
import { AutoRefresh } from "@/app/components/AutoRefresh";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Menunggu pembayaran",
  PAID: "Dibayar",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

function statusStyle(status: string) {
  const label = STATUS_LABEL[status] ?? status;
  if (label === "Selesai") return "bg-emerald-50 text-emerald-700";
  if (label === "Dibayar") return "bg-blue-50 text-blue-700";
  if (label === "Dibatalkan") return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-800";
}

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
}

export default async function PesananPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const q = (sp?.q ?? "").trim();
  const status = sp?.status ?? "";

  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ orderNumber: { contains: q, mode: "insensitive" } }, { productName: { contains: q, mode: "insensitive" } }, { robloxUsername: { contains: q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const hasActive = orders.some((o) => o.status === "PENDING" || o.status === "PAID");

  return (
    <main className="min-h-screen bg-[#F3F7FD] pb-16 text-[#303144]">
      <AutoRefresh enabled={hasActive} />
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div>
          <p className="text-[10px] font-black tracking-[.2em] text-[#2168E8]">AKUN</p>
          <h1 className="mt-1 text-[26px] font-black text-[#121518]">Transaksi Saya</h1>
          <p className="mt-1 text-[12px] text-[#64748B]">Semua pesanan tersimpan di sini. Status diperbarui otomatis.</p>
        </div>

        <form className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-4" method="get">
          <select name="status" defaultValue={status} className="rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-[12px] font-semibold outline-none">
            <option value="">Semua status</option>
            <option value="PENDING">Menunggu pembayaran</option>
            <option value="PAID">Dibayar</option>
            <option value="COMPLETED">Selesai</option>
            <option value="CANCELLED">Dibatalkan</option>
          </select>
          <input name="q" defaultValue={q} placeholder="Nomor pesanan / produk / username" className="rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-[12px] outline-none sm:col-span-2" />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-xl bg-[#2168E8] px-3 py-2.5 text-[12px] font-bold text-white">Cari</button>
            <Link href="/pesanan" className="rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-[12px] font-bold text-[#121518]">Reset</Link>
          </div>
        </form>

        {orders.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-[#DDE7F7] bg-white p-8 text-center text-[13px] text-[#64748B]">
            Belum ada pesanan. <Link href="/robux" className="font-semibold text-[#2168E8]">Top Up Robux</Link>
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {orders.map((o) => (
              <article key={o.id} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-[#94A3B8]">{new Date(o.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
                    <p className="mt-1 break-all text-[14px] font-black text-[#121518]">{o.orderNumber}</p>
                    <p className="mt-1 text-[12px] text-[#64748B]">{o.productName} · {o.itemId ? "1 item" : `${o.robuxAmount} Robux`} · @{o.robloxUsername}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-black ${statusStyle(o.status)}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
                    <strong className="text-[14px] text-[#121518]">{rupiah(o.price)}</strong>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF3FB] bg-[#F8FAFD] px-4 py-3">
                  <span className="text-[10px] text-[#64748B]">Metode: <strong className="uppercase text-[#2168E8]">{o.payMethod ?? "-"}</strong></span>
                  <div className="flex gap-2">
                    <Link href={`/pesanan/${o.orderNumber}`} className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[10px] font-bold text-[#121518]">Detail pesanan</Link>
                    <Link href={`/pesanan/${o.orderNumber}`} className="rounded-lg bg-[#2168E8] px-3 py-2 text-[10px] font-black text-white">{o.status === "PENDING" ? "Bayar sekarang" : "Lacak pesanan"}</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}