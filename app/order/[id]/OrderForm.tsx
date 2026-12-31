"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OrderForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, robloxUsername: username }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal membuat order");
      router.push(`/pesanan/${d.order.orderNumber}`);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal membuat order");
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3">
      {err ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
      <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Username Roblox" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-[13px] outline-none focus:border-[#2168E8]" />
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#2168E8] py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{loading ? "Memproses..." : "Buat Pesanan"}</button>
    </form>
  );
}