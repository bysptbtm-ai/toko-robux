"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { payWithSnap } from "@/app/lib/snap";



const PRESETS = [100, 500, 1000, 2000, 5000];

type Profile = { id: number; name: string; displayName: string; avatarUrl: string | null };

function Step({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-[13px] font-black text-white">{n}</span>
      <div>
        <p className="text-[14px] font-black text-[#252A41]">{title}</p>
        <p className="text-[11px] text-slate-400">{sub}</p>
      </div>
    </div>
  );
}

export function RobuxCheckout({ sold, pricePerRobux, normalPerRobux }: { sold: number; pricePerRobux: number; normalPerRobux: number }) {
  const router = useRouter();
  const [amountText, setAmountText] = useState("500");
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lookupErr, setLookupErr] = useState("");
  const [checking, setChecking] = useState(false);
  const [payMethod, setPayMethod] = useState<"qris" | "va">("qris");
  const [waNumber, setWaNumber] = useState("");
  const [agree2fa, setAgree2fa] = useState(false);
  const [agreeWa, setAgreeWa] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const amount = Number(amountText);
  const amountValid = Number.isInteger(amount) && amount >= 10 && amount <= 5000 && amount % 10 === 0;
  const price = amountValid ? amount * pricePerRobux : 0;
  const normalPrice = amountValid ? amount * normalPerRobux : 0;
  const saving = normalPrice > 0 ? Math.round((1 - price / normalPrice) * 100) : 0;
  const waValid = /^(\+62|62|0)8\d{7,12}$/.test(waNumber.replace(/[\s-]/g, ""));

  const missing: string[] = [];
  if (!profile) missing.push("username Roblox terverifikasi");
  if (!agree2fa) missing.push("centang konfirmasi 2 langkah akun");
  if (!agreePolicy) missing.push("centang persetujuan checkout");
  if (!agreeWa) missing.push("centang persetujuan WhatsApp");
  if (!waValid) missing.push("nomor WhatsApp aktif");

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

  async function submit() {
    setErr("");
    if (!amountValid) { setErr("Jumlah Robux harus kelipatan 10, min 10, max 5.000"); return; }
    if (missing.length > 0) { setErr("Belum lengkap: " + missing.join(", ")); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/orders/robux", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ robuxAmount: amount, robloxUsername: username.trim(), waNumber: waNumber.trim(), payMethod }) });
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
        } catch { /* fallback ke redirect */ }
      }
      if (pay?.redirectUrl) { window.location.href = pay.redirectUrl; return; }
      throw new Error("URL pembayaran tidak tersedia");
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); setBusy(false); }
  }
  useEffect(() => {
    const u = username.trim();
    if (u.length < 3) { setProfile(null); setLookupErr(""); return; }
    const t = setTimeout(() => { void lookup(); }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  return (
    <main className="min-h-screen bg-[#F3F7FD] pb-20 text-[#303144]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-10 lg:px-[90px] lg:py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 rounded-xl border border-[#E1E7F5] bg-white px-4 py-2 text-[12px] font-bold text-[#303144]">Kembali ke produk</Link>
            <h1 className="mt-4 text-[30px] font-black tracking-tight text-[#252A41] sm:text-[40px]">Selesaikan pesananmu</h1>
            <p className="mt-1 text-[13px] text-slate-500">Robux pilihanmu, selangkah lagi masuk ke akun.</p>
            <div className="mt-5 inline-flex flex-col rounded-2xl border border-[#E1E7F5] bg-white px-4 py-3">
              <span className="text-[9px] font-black uppercase tracking-[.2em] text-slate-400">Robux sudah dibeli pelanggan</span>
              <span className="text-[18px] font-black text-[#252A41]">{sold.toLocaleString("id-ID")} R$</span>
            </div>
          </div>
          <Image src="/image/killua-assets/Potret Anime Rambut Perak Bermata Biru-14.png" alt="" width={190} height={150} className="hidden shrink-0 md:block" />
        </div>

        <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#E7ECF7] bg-white p-5 shadow-[0_10px_30px_rgba(19,43,82,.05)] sm:p-7">
              <Step n={1} title="Produk & jumlah" sub="Pilih metode dan jumlah Robux" />
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#4F46E5] px-4 py-5 text-center">
                  <Image src="/image/killua-assets/Bocah Anime Rambut Putih Enerjik-9.png" alt="" fill sizes="300px" className="object-cover opacity-30" />
                  <span className="relative z-10 text-[13px] font-black text-[#252A41]">Via Username</span>
                </div>
              </div>

              <p className="mt-6 text-[12px] font-bold text-[#303144]">Jumlah Robux</p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {PRESETS.map((n) => (
                  <button key={n} type="button" onClick={() => setAmountText(String(n))} className={`rounded-xl border px-2 py-2 text-[12px] font-bold ${amount === n ? "border-[#4F46E5] bg-[#4F46E5] text-white" : "border-[#E1E7F5] bg-white text-slate-600"}`}>
                    {n.toLocaleString("id-ID")}
                  </button>
                ))}
              </div>

              <p className="mt-4 text-[12px] font-bold text-[#303144]">Jumlah custom (opsional)</p>
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#E1E7F5] bg-white px-3">
                <input value={amountText} onChange={(e) => setAmountText(e.target.value)} inputMode="numeric" placeholder="Contoh: 500" className="w-full bg-transparent py-2.5 text-[13px] outline-none" />
                <span className="text-[11px] text-slate-400">Robux</span>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">Min. 10 maks. 5.000 kelipatan 10 Robux</p>
              {!amountValid ? <p className="mt-1 text-[11px] font-semibold text-rose-600">Jumlah Robux tidak valid.</p> : null}
            </section>

            <section className="relative overflow-hidden rounded-3xl border border-[#E7ECF7] bg-white p-5 shadow-[0_10px_30px_rgba(19,43,82,.05)] sm:p-7">
              <Image src="/image/killua-assets/Pemanggil Petir Biru Berenergi-7.png" alt="" fill sizes="800px" className="object-cover opacity-[.12]" />
              <div className="relative">
                <Step n={2} title="Akun Roblox kamu" sub="Data ini hanya untuk proses pengiriman" />
                <p className="mt-4 text-[12px] font-bold text-[#303144]">Username Roblox</p>
                <div className="mt-2 flex gap-2">
                  <input value={username} onChange={(e) => { setUsername(e.target.value); setProfile(null); }} placeholder="Masukkan username Roblox" className="w-full rounded-xl border border-[#E1E7F5] bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#4F46E5]" />
                  <button type="button" onClick={() => void lookup()} disabled={checking} className="shrink-0 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-[12px] font-bold text-white disabled:opacity-50">{checking ? "..." : "Cek"}</button>
                </div>
                <p className="mt-1 text-[10px] text-slate-400">Ini akun yang akan menerima pesanan. Jangan bagikan ke siapa pun di luar TokoRobux.</p>
                {lookupErr ? <p className="mt-2 text-[11px] font-semibold text-rose-600">{lookupErr}</p> : null}
                {profile ? (
                  <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                    {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="h-10 w-10 rounded-full border border-emerald-200 object-cover" /> : null}
                    <div>
                      <p className="text-[13px] font-bold text-[#252A41]">{profile.displayName}</p>
                      <p className="text-[11px] text-slate-500">@{profile.name}</p>
                    </div>
                  </div>
                ) : null}

                <div className="mt-4 rounded-2xl border border-[#E1E7F5] bg-[#F8FAFF] p-3">
                  <p className="text-[12px] font-black text-[#252A41]">Catatan penting</p>
                  <p className="mt-1 text-[11px] text-slate-500">Via Username khusus akun yang sudah verifikasi 18+. Kalau order tidak sesuai usia, di luar tanggung jawab kami.</p>
                </div>

                <div className="mt-4 rounded-2xl border border-[#E1E7F5] p-3">
                  <p className="text-[12px] font-black text-[#252A41]">Akun penerima wajib menyatakan 2-Step Verification</p>
                  <p className="mt-1 text-[11px] text-slate-500">Tanpa ini, Roblox hanya mengizinkan 500 Robux masuk per hari dan 1.000 per bulan. Dengan 2-Step Verification, batasnya jadi 5.000 per hari dan 10.000 per 30 hari.</p>
                  <label className="mt-3 flex items-start gap-2 text-[11px] text-slate-600">
                    <input type="checkbox" checked={agree2fa} onChange={(e) => setAgree2fa(e.target.checked)} className="mt-0.5" />
                    <span>Aku sudah menyatakan Email (Secure) di akun penerima.</span>
                  </label>
                </div>
              </div>
            </section>
          </div>

          <aside className="rounded-3xl border border-[#E7ECF7] bg-white p-5 shadow-[0_10px_30px_rgba(19,43,82,.05)]">
            <p className="text-[15px] font-black text-[#252A41]">Ringkasan pesanan</p>
            <p className="text-[11px] text-slate-400">Cek kembali sebelum melanjutkan</p>
            <div className="mt-4 rounded-2xl bg-[#F3F1FF] px-4 py-3">
              <p className="text-[10px] font-black tracking-wider text-[#5B4BE0]">ROBUX / VIA USERNAME</p>
              <p className="text-[15px] font-black text-[#252A41]">{amountValid ? amount.toLocaleString("id-ID") : "-"} Robux</p>
              <p className="text-[11px] text-slate-400">Pengiriman via username</p>
            </div>
            <dl className="mt-4 space-y-2 text-[12px]">
              <div className="flex justify-between"><dt className="text-slate-500">Produk</dt><dd className="font-semibold">Via Username</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Harga per Robux</dt><dd className="font-semibold">Rp {pricePerRobux.toLocaleString("id-ID")}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Jumlah Robux</dt><dd className="font-semibold">{amountValid ? amount.toLocaleString("id-ID") : "-"} Robux</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Harga normal</dt><dd className="text-slate-400 line-through">Rp {normalPrice.toLocaleString("id-ID")}</dd></div>
              <div className="flex justify-between border-t border-[#E7ECF7] pt-2"><dt className="text-slate-500">Subtotal</dt><dd className="flex items-center gap-1 font-black text-[#252A41]">Rp {price.toLocaleString("id-ID")}{saving > 0 ? <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">Hemat {saving}%</span> : null}</dd></div>
            </dl>

            <div className="mt-4 border-t border-[#E7ECF7] pt-4">
              <Step n={3} title="Metode pembayaran" sub="Pilih metode pembayaran yang ingin kamu gunakan." />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPayMethod("qris")} className={`rounded-2xl border-2 px-3 py-3 text-left text-[12px] font-bold ${payMethod === "qris" ? "border-[#4F46E5] text-[#252A41]" : "border-[#E1E7F5] text-slate-500"}`}>QRIS<br /><span className="text-[10px] font-normal text-slate-400">Scan kode</span></button>
                <button type="button" onClick={() => setPayMethod("va")} className={`rounded-2xl border-2 px-3 py-3 text-left text-[12px] font-bold ${payMethod === "va" ? "border-[#4F46E5] text-[#252A41]" : "border-[#E1E7F5] text-slate-500"}`}>Virtual Account<br /><span className="text-[10px] font-normal text-slate-400">Transfer bank</span></button>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">Pembayaran tersedia setelah metode dan data akun dilengkapi.</p>
            </div>

            <div className="mt-4">
              <p className="text-[12px] font-bold text-[#303144]">Nomor WhatsApp aktif</p>
              <input value={waNumber} onChange={(e) => setWaNumber(e.target.value)} placeholder="08xxxxxxxxxx" className="mt-1 w-full rounded-xl border border-[#E1E7F5] px-3 py-2 text-[12px] outline-none focus:border-[#4F46E5]" />
              <label className="mt-2 flex items-start gap-2 text-[11px] text-slate-500">
                <input type="checkbox" checked={agreeWa} onChange={(e) => setAgreeWa(e.target.checked)} className="mt-0.5" />
                <span>Saya bersedia dihubungi tim TokoRobux via WhatsApp di nomor ini.</span>
              </label>
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-[#E7ECF7] pt-4">
              <div>
                <p className="text-[13px] font-black text-[#252A41]">Total bayar</p>
                <p className="text-[10px] text-slate-400">Rp {normalPrice.toLocaleString("id-ID")}{saving > 0 ? ` · Hemat ${saving}%` : ""}</p>
              </div>
              <p className="text-[20px] font-black text-[#252A41]">Rp {price.toLocaleString("id-ID")}</p>
            </div>

            <label className="mt-3 flex items-start gap-2 text-[11px] text-slate-500">
              <input type="checkbox" checked={agreePolicy} onChange={(e) => setAgreePolicy(e.target.checked)} className="mt-0.5" />
              <span>Aku paham kalau order gagal, dana dikembalikan sesuai kebijakan.</span>
            </label>

            {err ? <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-600">{err}</p> : null}

            <button type="button" onClick={() => void submit()} disabled={busy} className="mt-4 w-full rounded-2xl bg-[#4F46E5] py-3 text-[13px] font-black text-white disabled:opacity-50">{busy ? "Memproses..." : "Bayar Sekarang"}</button>
            <p className="mt-2 text-[10px] text-slate-400">{missing.length > 0 ? `Belum lengkap: ${missing.join(", ")}.` : "Siap dibayar."}</p>
          </aside>
        </div>
      </div>
    </main>
  );
}