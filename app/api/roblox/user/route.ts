import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: { username?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 }); }
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return NextResponse.json({ error: "INVALID_USERNAME", message: "Username Roblox tidak valid" }, { status: 400 });

  try {
    const r = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true }),
    });
    const j = (await r.json()) as { data?: Array<{ id: number; name: string; displayName?: string }> };
    const u = j.data?.[0];
    if (!u) return NextResponse.json({ error: "NOT_FOUND", message: "Username Roblox tidak ditemukan" }, { status: 404 });
    let avatarUrl: string | null = null;
    try {
      const tr = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${u.id}&size=150x150&format=Png&isCircular=true`);
      const tj = (await tr.json()) as { data?: Array<{ imageUrl?: string }> };
      avatarUrl = tj.data?.[0]?.imageUrl ?? null;
    } catch { /* abaikan */ }
    return NextResponse.json({ ok: true, id: u.id, name: u.name, displayName: u.displayName ?? u.name, avatarUrl });
  } catch {
    return NextResponse.json({ error: "ROBLOX_API_ERROR", message: "Gagal menghubungi Roblox" }, { status: 502 });
  }
}