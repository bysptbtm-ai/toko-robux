import { prisma } from "@/app/lib/db";
import { getPriceSettings } from "@/app/lib/settings";
import { RobuxCheckout } from "./RobuxCheckout";

export const dynamic = "force-dynamic";

export default async function RobuxPage() {
  const [agg, price] = await Promise.all([
    prisma.order.aggregate({ _sum: { robuxAmount: true }, where: { deletedAt: null, status: { in: ["PAID", "COMPLETED"] } } }),
    getPriceSettings(),
  ]);
  const sold = agg._sum.robuxAmount ?? 0;
  return <RobuxCheckout sold={sold} pricePerRobux={price.pricePerRobux} normalPerRobux={price.normalPerRobux} />;
}