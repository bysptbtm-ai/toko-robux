"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = { id: string; name: string; description: string; imageUrl: string; price: number; active: boolean };

export function ItemManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [price, setPrice] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() { setName(""); setDescription(""); setImageUrl(""); setPrice(""); setEditId(null); }
  function startEdit(it: Item) { setEditId(it.id); setName(it.name); setDescription(it.description); setImageUrl(it.imageUrl); setPrice(it.price ? String(it.price) : ""); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const payload = { name, description, imageUrl, price: price ? Number(price) : 0 };
      const res = await fetch(editId ? `/api/items/${editId}` : "/api/items", { method: editId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal menyimpan item");
      reset();
      router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); }
    finally { setBusy(false); }
  }

  async function onDelete(it: Item) {
    if (!window.confirm(`Hapus (soft delete) item ${it.name}?`)) return;
    setErr(""); setBusy(true);
    try {
      const res = await fetch(`/api/items/${it.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus");
      router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">{editId ? "Edit Item" : "Tambah Item"}</p>
        {err ? <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
        <form onSubmit={onSubmit} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama item" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="URL gambar (mis. /image/products/...)" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Harga (Rp, opsional)" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-xl bg-[#2168E8] px-4 py-2 text-[12px] font-bold text-white disabled:opacity-50">{busy ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah Item"}</button>
            {editId ? <button type="button" onClick={reset} className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-[12px] font-semibold text-[#64748B]">Batal</button> : null}
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Daftar item limited</p>
        {items.length === 0 ? <p className="mt-2 text-[13px] text-[#64748B]">Belum ada item. Halaman Item Roblox akan kosong sampai item ditambahkan.</p> : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]"><tr><th className="py-2">Nama</th><th>Gambar</th><th>Harga</th><th></th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-semibold">{it.name}</td>
                  <td className="max-w-[200px] truncate">{it.imageUrl || "-"}</td>
                  <td>{it.price ? it.price.toLocaleString("id-ID") + " Rp" : "-"}</td>
                  <td className="py-2 text-right">
                    <button type="button" onClick={() => startEdit(it)} className="mr-2 text-[11px] font-semibold text-[#2168E8]">Edit</button>
                    <button type="button" onClick={() => void onDelete(it)} className="text-[11px] font-semibold text-rose-600">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}