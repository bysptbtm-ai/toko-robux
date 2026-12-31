import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";
import { PayButton } from "./PayButton";

export const dynamic = "force-dynamic";

export default async function PesananDetailPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const order = await prisma.order.findFirst({ where: { orderNumber: no, userId: user.id, deletedAt: null } });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <Link href="/pesanan" className="text-[12px] font-semibold text-[#2168E8]">&larr; Kembali</Link>
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Detail Pesanan</p>
        <h1 className="mt-1 text-[20px] font-bold text-[#121518]">{order.orderNumber}</h1>
        <dl className="mt-3 space-y-1 text-[13px]">
          <div className="flex justify-between"><dt className="text-[#64748B]">Produk</dt><dd className="font-semibold">{order.productName}</dd></div>
          <div className="flex justify-between"><dt className="text-[#64748B]">Jumlah</dt><dd className="font-semibold">{order.robuxAmount} R$</dd></div>
          <div className="flex justify-between"><dt className="text-[#64748B]">Tujuan</dt><dd className="font-semibold">@{order.robloxUsername}</dd></div>
          <div className="flex justify-between"><dt className="text-[#64748B]">Harga</dt><dd className="font-semibold">{order.price.toLocaleString("id-ID")} Rp</dd></div>
          <div className="flex justify-between"><dt className="text-[#64748B]">Status</dt><dd className="font-semibold">{order.status}</dd></div>
        </dl>
        {order.status === "PENDING" ? (
          <div className="mt-4"><PayButton orderNumber={order.orderNumber} /></div>
        ) : null}
      </div>
    </div>
  );
}