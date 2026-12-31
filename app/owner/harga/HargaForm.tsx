"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
}

function MoneyField({ label, hint, value, onChange }: { label: string; hint: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] font-medium text-[#64748B]">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 focus-within:border-[#2168E8]">
        <span className="text-[13px] font-semibold text-[#64748B]">Rp</span>
        <input inputMode="numeric" value={String(value)} onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 0)} className="w-full text-sm outline-none" />
      </div>
      <span className="text-[11px] text-[#64748B]">{hint}</span>
    </div>
  );
}

export function HargaForm({ pricePerRobux, normalPerRobux }: { pricePerRobux: number; normalPerRobux: number }) {
  const router = useRouter();
  const [price, setPrice] = useState(pricePerRobux);
  const [normal, setNormal] = useState(normalPerRobux);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const small = price * 10;
  const bulk = price * 100;

  function setSmall(v: number) { setPrice(Math.max(1, Math.round(v / 10))); setMsg(""); setErr(""); }
  function setBulk(v: number) { setPrice(Math.max(1, Math.round(v / 100))); setMsg(""); setErr(""); }

  async function save() {
    setMsg(""); setErr("");
    if (!Number.isInteger(price) || price <= 0 || !Number.isInteger(normal) || normal <= 0) {
      setErr("Semua harga harus angka bulat lebih dari 0.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/settings/price", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pricePerRobux: price, normalPerRobux: normal }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal menyimpan harga.");
      setMsg("Harga berhasil disimpan.");
      router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal menyimpan harga."); }
    finally { setSaving(false); }
  }

  const savingPct = normal > 0 ? Math.max(0, Math.round((1 - price / normal) * 100)) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] text-[#64748B]">Via Username - Paket 10 Robux</p>
          <p className="mt-1 text-[15px] font-semibold text-[#121518]">{rupiah(small)}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] text-[#64748B]">Via Username - Paket 100 Robux</p>
          <p className="mt-1 text-[15px] font-semibold text-[#121518]">{rupiah(bulk)}</p>
        </div>
      </div>

      <div className="rounded-[26px] border border-[#E2E8F0] bg-white p-6">
        <p className="text-[18px] font-semibold text-[#121518]">Via Username</p>
        <p className="mt-1 text-[12px] text-[#64748B]">Buyer login tanpa password; Robux dikirim ke username.</p>
        <div className="mt-4 flex flex-col gap-3">
          <MoneyField label="Paket 10 Robux" hint={`Tampil sebagai ${rupiah(small)}`} value={small} onChange={setSmall} />
          <MoneyField label="Paket 100 Robux" hint={`Tampil sebagai ${rupiah(bulk)}`} value={bulk} onChange={setBulk} />
          <MoneyField label="Harga normal per Robux" hint={`Untuk coretan harga - Hemat ${savingPct}%`} value={normal} onChange={(n) => { setNormal(n); setMsg(""); setErr(""); }} />
        </div>
      </div>

      {err ? <p className="rounded-xl bg-[#fff0f4] px-4 py-3 text-[13px] font-medium text-[#c23d59]">{err}</p> : null}
      {msg ? <p className="rounded-xl bg-[#eaf7f0] px-4 py-3 text-[13px] font-medium text-[#15805a]">{msg}</p> : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={saving} onClick={save} className="rounded-xl bg-[#2168E8] px-6 py-3 text-[13px] font-semibold text-white disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan Harga"}</button>
        <button type="button" onClick={() => { setPrice(150); setNormal(200); setMsg(""); setErr(""); }} className="rounded-xl border border-[#E2E8F0] px-5 py-3 text-[13px] font-semibold text-[#121518]">Kembalikan ke default</button>
        <span className="text-[11px] text-[#64748B]">Default: 1.500 / 15.000</span>
      </div>
    </div>
  );
}