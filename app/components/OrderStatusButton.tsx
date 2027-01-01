"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("img"));
      img.onload = () => {
        const max = 1000;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > max || h > max) { const s = max / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("ctx")); return; }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function OrderStatusButton({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [proof, setProof] = useState("");
  const [err, setErr] = useState("");

  async function setStatus(next: string, proofUrl?: string) {
    setBusy(true); setErr("");
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next, proofUrl }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal ubah status");
      setOpen(false); setProof(""); router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); }
    finally { setBusy(false); }
  }

  if (status === "PAID") {
    return (
      <>
        <button disabled={busy} onClick={() => { setErr(""); setOpen(true); }} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-50">Tandai Selesai</button>
        {open ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,49,68,.5)] p-4" onClick={() => setOpen(false)}>
            <div className="w-full max-w-[380px] rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
              <p className="text-[16px] font-bold text-[#121518]">Selesaikan Pesanan</p>
              <p className="mt-1 text-[12px] text-[#64748B]">Upload bukti pengiriman (opsional). Bukti akan tampil di halaman pesanan buyer.</p>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) { try { setProof(await compressImage(f)); } catch { setErr("Gagal membaca gambar."); } }
                e.target.value = "";
              }} />
              {proof ? (
                <div className="mt-3">
                  <img src={proof} alt="Pratinjau bukti" className="h-[140px] w-full rounded-xl border border-[#E2E8F0] object-contain bg-[#F2F6FC]" />
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => fileRef.current?.click()} className="flex-1 rounded-lg border border-[#E2E8F0] py-2 text-[12px] font-semibold text-[#121518]">Ganti</button>
                    <button type="button" onClick={() => setProof("")} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[12px] font-semibold text-[#c23d59]">Hapus</button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="mt-3 flex h-[110px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#B9C7DE] bg-[#F8FAFD] text-center">
                  <span className="text-[12px] font-semibold text-[#2168E8]">Klik untuk pilih bukti</span>
                  <span className="text-[10px] text-[#64748B]">JPG/PNG</span>
                </button>
              )}
              {err ? <p className="mt-3 rounded-xl bg-[#fff0f4] px-3 py-2 text-[12px] font-medium text-[#c23d59]">{err}</p> : null}
              <div className="mt-5 flex gap-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-[#E2E8F0] py-2.5 text-[13px] font-semibold text-[#121518]">Batal</button>
                <button type="button" disabled={busy} onClick={() => void setStatus("COMPLETED", proof || undefined)} className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-[13px] font-semibold text-white disabled:opacity-50">{busy ? "Menyimpan..." : "Selesaikan"}</button>
              </div>
            </div>
          </div>
        ) : null}
      </>
    );
  }
  if (status === "PENDING") {
    return (
      <div className="flex flex-wrap gap-1">
        <button disabled={busy} onClick={() => void setStatus("PAID")} className="rounded-lg bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-50">Tandai Dibayar</button>
        <button disabled={busy} onClick={() => void setStatus("CANCELLED")} className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-50">Batalkan</button>
      </div>
    );
  }
  return null;
}