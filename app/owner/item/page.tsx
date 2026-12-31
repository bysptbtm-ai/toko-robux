import { prisma } from "@/app/lib/db";
import { ItemManager } from "./ItemManager";

export const dynamic = "force-dynamic";

export default async function OwnerItemPage() {
  const items = await prisma.limitedItem.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Item Limited</h1>
        <p className="mt-1 text-[12px] text-[#64748B]">Isi item yang tampil di halaman Item Roblox.</p>
      </div>
      <ItemManager items={items.map((i) => ({ id: i.id, name: i.name, description: i.description ?? "", imageUrl: i.imageUrl ?? "", price: i.price ?? 0, active: i.active }))} />
    </div>
  );
}