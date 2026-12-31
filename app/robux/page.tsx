import { prisma } from "@/app/lib/db";
import { RobuxCheckout } from "./RobuxCheckout";

export const dynamic = "force-dynamic";

export default async function RobuxPage() {
  const agg = await prisma.order.aggregate({
    _sum: { robuxAmount: true },
    where: { deletedAt: null, status: { in: ["PAID", "COMPLETED"] } },
  });
  const sold = agg._sum.robuxAmount ?? 0;
  return <RobuxCheckout sold={sold} />;
}