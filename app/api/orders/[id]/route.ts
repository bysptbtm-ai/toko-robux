import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { getCurrentOwner } from "@/app/lib/auth";

const allowed = ["PAID", "COMPLETED", "CANCELLED"];

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const owner = await getCurrentOwner();
  if (!owner) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await ctx.params;

  const body = (await req.json().catch(() => null)) as { status?: string } | null;
  const status = body?.status ?? "";
  if (!allowed.includes(status)) return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });

  const order = await prisma.order.findFirst({ where: { id, deletedAt: null } });
  if (!order) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const updated = await prisma.order.update({ where: { id }, data: { status, ...(status === "PAID" ? { paidAt: new Date() } : {}) } });
  return NextResponse.json({ ok: true, order: { id: updated.id, status: updated.status } });
}