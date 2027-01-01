import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/db";
import { hashPassword, createSession } from "@/app/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(60),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  const { name, email, password } = p.data;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "EMAIL_TAKEN", message: "Email sudah terdaftar" }, { status: 409 });
  const passwordHash = await hashPassword(password);
  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash, role: "BUYER" } });
    await createSession(user.id);
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return NextResponse.json({ error: "EMAIL_TAKEN", message: "Email sudah terdaftar" }, { status: 409 });
    throw e;
  }
}