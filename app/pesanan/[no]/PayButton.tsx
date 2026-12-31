"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { payWithSnap } from "@/app/lib/snap";

export function PayButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onPay() {
    setLoading(true); setErr("");
    try {
      const res = await fetch("/api/payments/midtrans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal memulai pembayaran");

      if (d?.token) {
        try {
          await payWithSnap({ token: String(d.token), clientKey: String(d.clientKey ?? ""), isProduction: Boolean(d.isProduction) });
          setLoading(false); router.refresh();
          return;
        } catch { /* fallback */ }
      }
      if (d?.redirectUrl) { window.location.href = d.redirectUrl; return; }
      throw new Error("URL pembayaran tidak tersedia");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal");
      setLoading(false);
    }
  }

  return (
    <div>
      {err ? <p className="mb-2 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
      <button onClick={onPay} disabled={loading} className="w-full rounded-xl bg-[#2168E8] py-3 text-[13px] font-bold text-white disabled:opacity-50">{loading ? "Memuat..." : "Bayar Sekarang"}</button>
    </div>
  );
}