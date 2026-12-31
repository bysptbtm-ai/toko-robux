"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RequestForm() {
  const router = useRouter();
  const [robuxAmount, setRobuxAmount] = useState("");
  const [robloxUsername, setRobloxUsername] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setOk(""); setLoading(true);
    try {
      const res = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ robuxAmount: Number(robuxAmount), robloxUsername, note }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal mengirim request");
      setOk(`Request terkirim: ${d.request.requestNumber}`);
      setRobuxAmount(""); setRobloxUsername(""); setNote("");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal mengirim request");
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-2">
      {err ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
      {ok ? <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[12px] font-semibold text-emerald-700">{ok}</p> : null}
      <input required type="number" min={10} value={robuxAmount} onChange={(e) => setRobuxAmount(e.target.value)} placeholder="Jumlah Robux (min 10)" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px]" />
      <input required value={robloxUsername} onChange={(e) => setRobloxUsername(e.target.value)} placeholder="Username Roblox" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px]" />
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan (opsional)" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px]" />
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#2168E8] py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{loading ? "Mengirim..." : "Kirim Request"}</button>
    </form>
  );
}