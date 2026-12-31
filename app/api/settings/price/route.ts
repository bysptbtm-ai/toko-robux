import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentOwner } from "@/app/lib/auth";
import { getPriceSettings, setPriceSettings } from "@/app/lib/settings";

const schema = z.object({
  pricePerRobux: z.coerce.number().int().min(1).max(1000000),
  normalPerRobux: z.coerce.number().int().min(1).max(1000000),
});

export async function GET() {
  const s = await getPriceSettings();
  return NextResponse.json(s);
}

export async function PUT(req: Request) {
  const owner = await getCurrentOwner();
  if (!owner) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "VALIDATION", message: p.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  await setPriceSettings(p.data.pricePerRobux, p.data.normalPerRobux);
  return NextResponse.json({ ok: true });
}