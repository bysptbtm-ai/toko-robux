/* eslint-disable @next/next/no-img-element */
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { payWithSnap } from "@/app/lib/snap";

type Item = { id: string; name: string; desc: string; image: string; price: number; stock: number };
type Profile = { id: number; name: string; displayName: string; avatarUrl: string | null };

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
}

export function ItemList({ items, initialQ = "" }: { items: Item[]; initialQ?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [buy, setBuy] = useState<Item | null>(null);
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lookupErr, setLookupErr] = useState("");
  const [checking, setChecking] = useState(false);
  const [wa, setWa] = useState("");
  const [payMethod, setPayMethod] = useState<"qris" | "va">("qris");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((it) => it.name.toLowerCase().includes(s) || it.desc.toLowerCase().includes(s)) : items;
  }, [q, items]);

  async function lookup() {
    setLookupErr("");
    setProfile(null);
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) { setLookupErr("Username Roblox tidak valid (3-20 huruf/angka/_)"); return; }
    setChecking(true);
    try {
      const res = await fetch("/api/roblox/user", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: username.trim() }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Username Roblox tidak ditemukan");
      setProfile({ id: d.id, name: d.name, displayName: d.displayName, avatarUrl: d.avatarUrl ?? null });
    } catch (e) { setLookupErr(e instanceof Error ? e.message : "Gagal cek username"); }
    finally { setChecking(false); }
  }

  useEffect(() => {
    if (!buy) return;
    const u = username.trim();
    if (u.length < 3) { setProfile(null); setLookupErr(""); return; }
    const t = setTimeout(() => { void lookup(); }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, buy]);

  const waValid = /^(\+62|62|0)8\d{7,12}$/.test(wa.replace(/[\s-]/g, ""));

  async function submitBuy() {
    if (!buy) return;
    setErr("");
    if (!profile) { setErr("Cek username Roblox dulu (harus muncul akunnya)."); return; }
    if (!waValid) { setErr("Nomor WhatsApp tidak valid."); return; }
    if (!agree) { setErr("Centang persetujuan dulu."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/orders/item", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId: buy.id, robloxUsername: username.trim(), waNumber: wa.trim(), payMethod }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal membuat pesanan");
      const orderNumber = d.order.orderNumber as string;

      const payRes = await fetch("/api/payments/midtrans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber }) });
      const pay = await payRes.json().catch(() => null);
      if (!payRes.ok) throw new Error(pay?.message || "Gagal memulai pembayaran");

      if (pay?.token) {
        try {
          await payWithSnap({ token: String(pay.token), clientKey: String(pay.clientKey ?? ""), isProduction: Boolean(pay.isProduction) });
          router.push(`/pesanan/${orderNumber}`);
          return;
        } catch { /* fallback */ }
      }
      if (pay?.redirectUrl) { window.location.href = pay.redirectUrl; return; }
      throw new Error("URL pembayaran tidak tersedia");
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); setBusy(false); }
  }

  return (
    <main className="min-h-screen bg-[#F3F7FD] pb-16">
      <section className="px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-5 text-center">
            <p className="text-[10px] font-black tracking-[.2em] text-[#2875F5]">KATALOG</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[#17243C] sm:text-3xl">Item Limited Roblox</h1>
            <p className="mt-2 text-sm text-slate-500">Koleksi item limited pilihan.</p>
          </div>

          <div className="mx-auto mb-5 max-w-[420px]">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari item..." className="w-full rounded-xl border border-[#E1E7F5] bg-white px-4 py-2.5 text-[13px] outline-none focus:border-[#2875F5]" />
          </div>

          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#C9D6EE] bg-white/70 p-8 text-center text-[13px] text-slate-500">Belum ada item limited. Item akan tampil setelah ditambahkan lewat panel owner.</p>
          ) : list.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Item tidak ditemukan.</p>
          ) : (
            <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((it) => (
                <div key={it.id} className="sobuxx-hover overflow-hidden rounded-2xl border border-[#DDE7F7] bg-white shadow-[0_8px_22px_rgba(19,43,82,.06)]">
                  <div className="relative aspect-square bg-[#EEF3FB]">
                    {it.image ? (
                      it.image.startsWith("data:")
                        ? <img src={it.image} alt={it.name} className="h-full w-full object-contain p-3" />
                        : <Image src={it.image} alt={it.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-contain p-3" />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <p className="text-[13px] font-black text-[#17243C]">{it.name}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{it.desc}</p>
                    <p className="mt-2 text-[13px] font-black text-[#2168E8]">{it.price > 0 ? rupiah(it.price) : "Harga menyusul"}</p>
                    <p className={`mt-1 text-[11px] font-semibold ${it.stock > 0 ? "text-emerald-600" : "text-rose-600"}`}>{it.stock > 0 ? "Stok: " + it.stock : "Stok habis"}</p>
                    <button type="button" onClick={() => { setBuy(it); setErr(""); setUsername(""); setProfile(null); setLookupErr(""); setWa(""); setAgree(false); }} disabled={it.stock <= 0} className="mt-3 w-full rounded-lg bg-[#2168E8] py-2 text-[12px] font-bold text-white disabled:opacity-40">{it.stock > 0 ? "Beli Sekarang" : "Stok Habis"}</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {buy ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,49,68,.5)] p-4" onClick={() => setBuy(null)}>
          <div className="max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              {buy.image ? <img src={buy.image} alt={buy.name} className="h-16 w-16 shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F2F6FC] object-contain p-1" /> : null}
              <div className="min-w-0">
                <p className="text-[17px] font-bold text-[#121518]">Beli {buy.name}</p>
                <p className="mt-1 text-[12px] text-[#64748B]">{rupiah(buy.price)} · Stok {buy.stock}</p>
              </div>
              <button type="button" onClick={() => setBuy(null)} className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F6F7F9] text-[#121518]">x</button>
            </div>

            <p className="mt-4 text-[12px] font-bold text-[#303144]">Username Roblox</p>
            <div className="mt-1 flex gap-2">
              <input value={username} onChange={(e) => { setUsername(e.target.value); setProfile(null); }} placeholder="Masukkan username Roblox" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-[13px] outline-none focus:border-[#2168E8]" />
              <button type="button" onClick={() => void lookup()} disabled={checking} className="shrink-0 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-[12px] font-bold text-white disabled:opacity-50">{checking ? "..." : "Cek"}</button>
            </div>
            {lookupErr ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{lookupErr}</p> : null}
            {profile ? (
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="h-9 w-9 rounded-full border border-emerald-200 object-cover" /> : null}
                <div>
                  <p className="text-[12px] font-bold text-[#252A41]">{profile.displayName}</p>
                  <p className="text-[11px] text-slate-500">@{profile.name}</p>
                </div>
              </div>
            ) : null}

            <p className="mt-3 text-[12px] font-bold text-[#303144]">Nomor WhatsApp</p>
            <input value={wa} onChange={(e) => setWa(e.target.value)} placeholder="08xxxxxxxxxx" className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-[13px] outline-none focus:border-[#2168E8]" />
            <label className="mt-2 flex items-start gap-2 text-[11px] text-slate-500">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
              <span>Aku setuju data ini dipakai untuk proses pesanan.</span>
            </label>

            <p className="mt-3 text-[12px] font-bold text-[#303144]">Metode pembayaran</p>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPayMethod("qris")} className={`rounded-xl border-2 px-3 py-2.5 text-[12px] font-bold ${payMethod === "qris" ? "border-[#4F46E5] text-[#252A41]" : "border-[#E1E7F5] text-slate-500"}`}>QRIS</button>
              <button type="button" onClick={() => setPayMethod("va")} className={`rounded-xl border-2 px-3 py-2.5 text-[12px] font-bold ${payMethod === "va" ? "border-[#4F46E5] text-[#252A41]" : "border-[#E1E7F5] text-slate-500"}`}>Virtual Account</button>
            </div>

            {err ? <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setBuy(null)} className="flex-1 rounded-xl border border-[#E2E8F0] py-2.5 text-[13px] font-semibold text-[#121518]">Batal</button>
              <button type="button" disabled={busy} onClick={() => void submitBuy()} className="flex-1 rounded-xl bg-[#2168E8] py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{busy ? "Memproses..." : "Bayar Sekarang"}</button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}