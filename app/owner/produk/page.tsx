import { prisma } from "@/app/lib/db";
import { ProductManager } from "./ProductManager";

export const dynamic = "force-dynamic";

export default async function OwnerProdukPage() {
  const products = await prisma.product.findMany({ where: { deletedAt: null }, orderBy: { price: "asc" } });
  const requests = await prisma.topupRequest.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 30, include: { user: { select: { email: true } } } });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Katalog &amp; Request</h1>
      </div>

      <ProductManager products={products.map((p) => ({ id: p.id, name: p.name, description: p.description ?? "", robuxAmount: p.robuxAmount, price: p.price, active: p.active }))} />

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Request terbaru</p>
        {requests.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#64748B]">Belum ada request.</p>
        ) : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]"><tr><th className="py-2">Nomor</th><th>User</th><th>Robux</th><th>Username</th><th>Status</th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-semibold">{r.requestNumber}</td>
                  <td>{r.user.email}</td>
                  <td>{r.robuxAmount} R$</td>
                  <td>@{r.robloxUsername}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}