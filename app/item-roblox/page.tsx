import { prisma } from "@/app/lib/db";
import { ItemList } from "./ItemList";

export const dynamic = "force-dynamic";

export default async function ItemRobloxPage() {
  const items = await prisma.limitedItem.findMany({ where: { deletedAt: null, active: true }, orderBy: { createdAt: "desc" } });
  return <ItemList items={items.map((i) => ({ id: i.id, name: i.name, desc: i.description ?? "", image: i.imageUrl ?? "" }))} />;
}