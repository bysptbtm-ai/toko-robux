import { prisma } from "@/app/lib/db";
import { ItemManager } from "./ItemManager";

export const dynamic = "force-dynamic";

export default async function OwnerKatalogPage() {
  const items = await prisma.limitedItem.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  return <ItemManager items={items.map((i) => ({ id: i.id, name: i.name, description: i.description ?? "", imageUrl: i.imageUrl ?? "", price: i.price ?? 0, stock: i.stock ?? 0, active: i.active }))} />;
}