import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/db";
import { getCurrentOwner } from "@/app/lib/auth";

const schema = z.object({
  status: z.enum(["PAID", "COMPLETED", "CANCELLED"]),
  proofUrl: z.string().trim().max(3000000).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const owner = await getCurrentOwner();
  if (!owner) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await ctx.params;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });

  const order = await prisma.order.findFirst({ where: { id, deletedAt: null } });
  if (!order) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: p.data.status,
      ...(p.data.status === "PAID" ? { paidAt: order.paidAt ?? new Date() } : {}),
      ...(p.data.status === "COMPLETED" ? { completedAt: new Date(), proofUrl: p.data.proofUrl || order.proofUrl } : {}),
    },
  });
  if (p.data.status === "CANCELLED" && order.status === "PENDING" && order.itemId) {
    await prisma.limitedItem.update({ where: { id: order.itemId }, data: { stock: { increment: 1 } } }).catch(() => undefined);
  }
  return NextResponse.json({ ok: true, order: { id: updated.id, status: updated.status } });
}