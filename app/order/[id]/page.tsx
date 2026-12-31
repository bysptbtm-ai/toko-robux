import { notFound, redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";
import { OrderForm } from "./OrderForm";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const product = await prisma.product.findFirst({ where: { id, deletedAt: null, active: true } });
  if (!product) notFound();

  return (
    <div className="mx-auto my-10 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Checkout</p>
      <h1 className="mt-1 text-[22px] font-bold text-[#121518]">{product.name}</h1>
      <p className="mt-1 text-[12px] text-[#64748B]">{product.robuxAmount} R$ - {product.price.toLocaleString("id-ID")} Rp</p>
      <OrderForm productId={product.id} />
    </div>
  );
}