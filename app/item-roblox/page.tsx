import { prisma } from "@/app/lib/db";
import { ItemList } from "./ItemList";

export const dynamic = "force-dynamic";

export default async function ItemRobloxPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.limitedItem.findMany({ where: { deletedAt: null, active: true }, orderBy: { createdAt: "desc" } });
  return <ItemList initialQ={sp?.q ?? ""} items={items.map((i) => ({ id: i.id, name: i.name, desc: i.description ?? "", image: i.imageUrl ?? "", price: i.price ?? 0, stock: i.stock ?? 0 }))} />;
}