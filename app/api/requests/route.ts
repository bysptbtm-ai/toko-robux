import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";

const schema = z.object({
  robuxAmount: z.coerce.number().int().min(10, "Minimal 10 R$").max(100000),
  robloxUsername: z.string().trim().regex(/^[A-Za-z0-9_]{3,20}$/, "Username Roblox tidak valid (3-20)"),
  note: z.string().trim().max(200).optional().default(""),
});

function makeNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `REQ-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const requests = await prisma.topupRequest.findMany({ where: { userId: user.id, deletedAt: null }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Silakan login dulu" }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });

  const request = await prisma.topupRequest.create({
    data: { requestNumber: makeNumber(), userId: user.id, robuxAmount: p.data.robuxAmount, robloxUsername: p.data.robloxUsername, note: p.data.note || null },
  });
  return NextResponse.json({ ok: true, request: { requestNumber: request.requestNumber, status: request.status } }, { status: 201 });
}