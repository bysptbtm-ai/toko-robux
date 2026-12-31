/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Item = { id: string; name: string; description: string; imageUrl: string; price: number; stock: number; active: boolean };

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
}

function isDataUrl(src: string) {
  return src.startsWith("data:");
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("img"));
      img.onload = () => {
        const max = 800;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > max || h > max) {
          const s = max / Math.max(w, h);
          w = Math.round(w * s);
          h = Math.round(h * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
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

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-[26px] border border-[#E2E8F0] bg-white p-5">
      <p className="text-[12px] text-[#64748B]">{label}</p>
      <p className="mt-2 text-[28px] font-bold text-[#121518]">{value}</p>
      <p className="mt-1 text-[11px] text-[#64748B]">{sub}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] font-medium text-[#64748B]">{label}</span>
      {children}
    </div>
  );
}

export function ItemManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [modal, setModal] = useState<{ mode: "tambah" } | { mode: "edit"; item: Item } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = items.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter === "Aktif" && !p.active) return false;
    if (statusFilter === "Tidak Aktif" && p.active) return false;
    return true;
  });

  const totalItem = items.length;
  const itemAktif = items.filter((p) => p.active).length;
  const stokTersedia = items.filter((p) => p.active).reduce((s, p) => s + (p.stock || 0), 0);

  async function del(id: string) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch (e) { alert(e instanceof Error ? e.message : "Gagal hapus."); }
    finally { setDeleting(false); }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Operasional</p>
          <h1 className="mt-1 text-[32px] font-bold text-[#121518]">Limited Items</h1>
          <p className="mt-1 text-[13px] text-[#64748B]">Kelola koleksi limited, harga, dan ketersediaan item.</p>
        </div>
        <button type="button" onClick={() => setModal({ mode: "tambah" })} className="flex items-center gap-2 rounded-xl bg-[#2168E8] px-4 py-3 text-[13px] font-semibold text-white hover:bg-[#174DA8]">+ Tambah Item</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi label="Total item" value={String(totalItem)} sub="Koleksi dalam katalog" />
        <Kpi label="Item aktif" value={String(itemAktif)} sub="Siap dibeli oleh buyer" />
        <Kpi label="Stok tersedia" value={String(stokTersedia)} sub="Unit siap dijual" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex w-full items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 md:w-[280px]">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama item..." className="w-full text-sm outline-none" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-3 text-[13px] font-medium text-[#121518] outline-none">
          <option>Semua status</option><option>Aktif</option><option>Tidak Aktif</option>
        </select>
        <span className="ml-auto text-[12px] text-[#64748B]">{filtered.length} item ditampilkan</span>
      </div>

      {filtered.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[26px] border border-dashed border-[#E2E8F0] bg-white text-center">
          <p className="text-sm font-semibold text-[#121518]">{items.length === 0 ? "Belum ada item" : "Item tidak ditemukan"}</p>
          <p className="mt-1 text-xs text-[#64748B]">{items.length === 0 ? "Klik Tambah Item untuk menambahkan koleksi limited." : "Coba ubah kata kunci atau filter status."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <div className="relative h-[200px] w-full bg-[#F2F6FC]">
                {p.imageUrl ? (
                  isDataUrl(p.imageUrl)
                    ? <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                    : <Image src={p.imageUrl} alt={p.name} fill sizes="300px" className="object-cover" />
                ) : <div className="flex h-full w-full items-center justify-center text-[#64748B]">No image</div>}
                <span className="absolute left-3 top-3 rounded-lg bg-[#2168E8] px-2 py-1 text-[10px] font-bold text-white">LIMITED</span>
              </div>
              <div className="flex flex-col gap-1 p-4">
                <p className="truncate text-[14px] font-semibold text-[#121518]">{p.name}</p>
                <p className="text-[13px] font-bold text-[#2168E8]">{rupiah(p.price)}</p>
                <p className="text-[12px] text-[#64748B]">Stok: {p.stock ?? 0} unit</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className={`text-[12px] font-medium ${p.active ? "text-[#15805a]" : "text-[#64748B]"}`}>- {p.active ? "Aktif" : "Tidak Aktif"}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setModal({ mode: "edit", item: p })} className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-[12px] font-semibold text-[#121518]">Edit</button>
                    <button type="button" onClick={() => setDeleteTarget(p)} className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-[12px] font-semibold text-[#c23d59]">Hapus</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,49,68,.5)] p-4" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-[380px] rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <p className="text-[16px] font-bold text-[#121518]">Hapus Item</p>
            <p className="mt-2 text-[13px] text-[#64748B]">Yakin mau hapus <span className="font-semibold text-[#121518]">{deleteTarget.name}</span>?</p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="flex-1 rounded-xl border border-[#E2E8F0] py-2.5 text-[13px] font-semibold text-[#121518]">Batal</button>
              <button type="button" disabled={deleting} onClick={() => void del(deleteTarget.id)} className="flex-1 rounded-xl bg-[#c23d59] py-2.5 text-[13px] font-semibold text-white disabled:opacity-50">{deleting ? "Menghapus..." : "Hapus"}</button>
            </div>
          </div>
        </div>
      ) : null}

      {modal ? <ItemModal modal={modal} onClose={() => setModal(null)} onSaved={() => router.refresh()} /> : null}
    </div>
  );
}

function ItemModal({ modal, onClose, onSaved }: { modal: { mode: "tambah" } | { mode: "edit"; item: Item }; onClose: () => void; onSaved: () => void }) {
  const editing = modal.mode === "edit" ? modal.item : null;
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(editing?.name ?? "");
  const [price, setPrice] = useState(editing ? String(editing.price) : "");
  const [stock, setStock] = useState(editing ? String(editing.stock) : "0");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [imageUrl, setImageUrl] = useState(editing?.imageUrl ?? "");
  const [active, setActive] = useState(editing ? editing.active : true);
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function pickImage(file: File) {
    if (!file.type.startsWith("image/")) { setError("File harus berupa gambar (JPG/PNG)."); return; }
    if (file.size > 3 * 1024 * 1024) { setError("Ukuran gambar maksimal 3 MB."); return; }
    setProcessing(true); setError("");
    try {
      const dataUrl = await compressImage(file);
      setImageUrl(dataUrl);
    } catch { setError("Gagal membaca gambar."); }
    finally { setProcessing(false); }
  }

  async function save() {
    if (!name.trim()) { setError("Nama item wajib diisi."); return; }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) { setError("Harga harus angka positif."); return; }
    if (!imageUrl.trim()) { setError("Pilih gambar item dulu."); return; }
    setBusy(true); setError("");
    try {
      const body = { name: name.trim(), description: description.trim(), imageUrl: imageUrl.trim(), price: priceNum, stock: Number(stock) || 0, active };
      const res = await fetch(editing ? `/api/items/${editing.id}` : "/api/items", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || data?.error || "Gagal simpan item.");
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal simpan item."); }
    finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,49,68,.5)] p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <p className="text-[18px] font-bold text-[#121518]">{editing ? "Edit Item" : "Tambah Item"}</p>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F7F9] text-[#121518]">x</button>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Nama item"><input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm outline-none focus:border-[#2168E8]" placeholder="Violet Valkyrie" /></Field>
          <Field label="Harga (Rp)"><input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm outline-none focus:border-[#2168E8]" placeholder="125000" /></Field>
          <Field label="Stok (unit)"><input value={stock} onChange={(e) => setStock(e.target.value)} inputMode="numeric" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm outline-none focus:border-[#2168E8]" placeholder="0" /></Field>
          <Field label="Gambar item">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void pickImage(f);
                e.target.value = "";
              }}
            />
            {imageUrl ? (
              <div className="rounded-xl border border-[#E2E8F0] p-2">
                <div className="flex h-[160px] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F2F6FC]">
                  <img src={imageUrl} alt="Pratinjau" className="max-h-full max-w-full object-contain" />
                </div>
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={processing} onClick={() => fileRef.current?.click()} className="flex-1 rounded-lg border border-[#E2E8F0] py-2 text-[12px] font-semibold text-[#121518] disabled:opacity-50">{processing ? "Memproses..." : "Ganti gambar"}</button>
                  <button type="button" onClick={() => setImageUrl("")} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[12px] font-semibold text-[#c23d59]">Hapus</button>
                </div>
              </div>
            ) : (
              <button type="button" disabled={processing} onClick={() => fileRef.current?.click()} className="flex h-[140px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#B9C7DE] bg-[#F8FAFD] text-center disabled:opacity-50">
                <span className="text-[13px] font-semibold text-[#2168E8]">{processing ? "Memproses gambar..." : "Klik untuk pilih gambar"}</span>
                <span className="text-[11px] text-[#64748B]">JPG/PNG, maks 3 MB</span>
              </button>
            )}
          </Field>
          <Field label="Deskripsi item (opsional)"><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#2168E8]" placeholder="Deskripsi item Roblox..." /></Field>
          <label className="flex items-center gap-2 text-[13px] font-medium text-[#121518]">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4" /> Item aktif (langsung tayang ke buyer)
          </label>
        </div>
        {error ? <p className="mt-3 rounded-xl bg-[#fff0f4] px-3 py-2 text-[12px] font-medium text-[#c23d59]">{error}</p> : null}
        <button type="button" disabled={busy || processing} onClick={() => void save()} className="mt-4 w-full rounded-xl bg-[#2168E8] py-3 text-[13px] font-semibold text-white disabled:opacity-50">{busy ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </div>
  );
}
