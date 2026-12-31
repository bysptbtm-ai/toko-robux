import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";
import { PayButton } from "./PayButton";
import { AutoRefresh } from "@/app/components/AutoRefresh";

export const dynamic = "force-dynamic";

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
}

const META: Record<string, { title: string; sub: string; badge: string; icon: string; iconBg: string }> = {
  PENDING: { title: "Menunggu Pembayaran", sub: "Selesaikan pembayaran sebelum pesanan kedaluwarsa.", badge: "bg-amber-50 text-amber-700", icon: "!", iconBg: "bg-amber-50 text-amber-600" },
  PAID: { title: "Pembayaran Berhasil", sub: "Pesananmu sedang diproses.", badge: "bg-blue-50 text-blue-700", icon: "OK", iconBg: "bg-blue-50 text-blue-600" },
  COMPLETED: { title: "Pesanan Selesai", sub: "Robux sudah dikirim ke akun Roblox kamu.", badge: "bg-emerald-50 text-emerald-700", icon: "OK", iconBg: "bg-emerald-50 text-emerald-600" },
  CANCELLED: { title: "Pesanan Dibatalkan", sub: "Pesanan ini sudah dibatalkan.", badge: "bg-rose-50 text-rose-600", icon: "X", iconBg: "bg-rose-50 text-rose-600" },
};

export default async function PesananDetailPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const order = await prisma.order.findFirst({ where: { orderNumber: no, userId: user.id, deletedAt: null } });
  if (!order) notFound();

  const meta = META[order.status] ?? META.PENDING;
  const isPaid = order.status === "PAID" || order.status === "COMPLETED";
  const isDone = order.status === "COMPLETED";
  const stepDone = [true, isPaid, isPaid, isDone];
  const STEPS = ["Pesanan dibuat", "Pembayaran diterima", "Pesanan diproses", "Selesai"];

  return (
    <main className="min-h-screen bg-[#F3F7FD] pb-16 text-[#303144]">
      <AutoRefresh enabled={order.status === "PENDING" || order.status === "PAID"} />
      <div className="mx-auto max-w-[760px] px-4 py-8">
        <Link href="/pesanan" className="text-[12px] font-semibold text-[#2168E8]">← Semua pesanan</Link>

        <div className="mt-4 rounded-3xl border border-[#E1E7F5] bg-white p-6 shadow-[0_10px_30px_rgba(19,43,82,.05)] sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className={`flex h-14 w-14 items-center justify-center rounded-full text-[18px] font-black ${meta.iconBg}`}>{meta.icon}</span>
            <h1 className="mt-4 text-[24px] font-black text-[#252A41]">{meta.title}</h1>
            <p className="mt-1 text-[12px] text-slate-500">{meta.sub}</p>
            <span className={`mt-3 inline-block rounded-full px-3 py-1 text-[11px] font-bold ${meta.badge}`}>{order.status}</span>
          </div>
          {order.status === "PENDING" ? (
            <div className="mx-auto mt-5 max-w-[320px]">
              <PayButton orderNumber={order.orderNumber} />
            </div>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-[#E1E7F5] bg-white p-6">
            <p className="text-[13px] font-black text-[#252A41]">Detail Pesanan</p>
            <dl className="mt-3 space-y-2 text-[12px]">
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Order ID</dt><dd className="font-semibold">{order.orderNumber}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Produk</dt><dd className="font-semibold">{order.productName}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Jumlah</dt><dd className="font-semibold">{order.robuxAmount} R$</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Tujuan</dt><dd className="font-semibold">@{order.robloxUsername}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Harga</dt><dd className="font-semibold">{rupiah(order.price)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Metode</dt><dd className="font-semibold uppercase">{order.payMethod ?? "-"}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Dibuat</dt><dd className="font-semibold">{new Date(order.createdAt).toLocaleString("id-ID")}</dd></div>
              {order.paidAt ? <div className="flex justify-between gap-2"><dt className="text-slate-500">Dibayar</dt><dd className="font-semibold">{new Date(order.paidAt).toLocaleString("id-ID")}</dd></div> : null}
            </dl>
          </div>

          <div className="rounded-3xl border border-[#E1E7F5] bg-white p-6">
            <p className="text-[13px] font-black text-[#252A41]">Status Pesanan</p>
            <ol className="mt-4 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-black ${stepDone[i] ? "bg-[#2168E8] text-white" : "bg-[#EEF3FB] text-slate-400"}`}>{stepDone[i] ? "OK" : i + 1}</span>
                  <span className={`text-[12px] font-semibold ${stepDone[i] ? "text-[#252A41]" : "text-slate-400"}`}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </main>
  );
}