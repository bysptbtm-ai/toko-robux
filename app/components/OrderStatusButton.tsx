"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OrderStatusButton({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setStatus(next: string) {
    setBusy(true);
    try {
      await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      router.refresh();
    } finally { setBusy(false); }
  }

  if (status === "PAID") {
    return <button disabled={busy} onClick={() => void setStatus("COMPLETED")} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-50">Tandai Selesai</button>;
  }
  if (status === "PENDING") {
    return <button disabled={busy} onClick={() => void setStatus("CANCELLED")} className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-50">Batalkan</button>;
  }
  return null;
}