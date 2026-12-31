"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Product = { id: string; name: string; description: string; robuxAmount: number; price: number; active: boolean };

export function ProductManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [robuxAmount, setRobuxAmount] = useState("");
  const [price, setPrice] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() { setName(""); setDescription(""); setRobuxAmount(""); setPrice(""); setEditId(null); }

  function startEdit(p: Product) { setEditId(p.id); setName(p.name); setDescription(p.description); setRobuxAmount(String(p.robuxAmount)); setPrice(String(p.price)); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const payload = { name, description, robuxAmount: Number(robuxAmount), price: Number(price) };
      const res = await fetch(editId ? `/api/products/${editId}` : "/api/products", { method: editId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "Gagal menyimpan produk");
      reset();
      router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); }
    finally { setBusy(false); }
  }

  async function onDelete(p: Product) {
    if (!window.confirm(`Hapus (soft delete) produk ${p.name}?`)) return;
    setErr(""); setBusy(true);
    try {
      const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus");
      router.refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal"); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">{editId ? "Edit Produk" : "Tambah Produk"}</p>
        {err ? <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-600">{err}</p> : null}
        <form onSubmit={onSubmit} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama produk" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input required type="number" value={robuxAmount} onChange={(e) => setRobuxAmount(e.target.value)} placeholder="Jumlah Robux" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <input required type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Harga (Rp)" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-xl bg-[#2168E8] px-4 py-2 text-[12px] font-bold text-white disabled:opacity-50">{busy ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah Produk"}</button>
            {editId ? <button type="button" onClick={reset} className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-[12px] font-semibold text-[#64748B]">Batal</button> : null}
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Daftar produk</p>
        {products.length === 0 ? <p className="mt-2 text-[13px] text-[#64748B]">Belum ada produk.</p> : (
          <table className="mt-3 w-full text-left text-[12px]">
            <thead className="text-[#64748B]"><tr><th className="py-2">Nama</th><th>Robux</th><th>Harga</th><th>Aktif</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-semibold">{p.name}</td>
                  <td>{p.robuxAmount} R$</td>
                  <td>{p.price.toLocaleString("id-ID")} Rp</td>
                  <td>{p.active ? "ya" : "tidak"}</td>
                  <td className="py-2 text-right">
                    <button type="button" onClick={() => startEdit(p)} className="mr-2 text-[11px] font-semibold text-[#2168E8]">Edit</button>
                    <button type="button" onClick={() => void onDelete(p)} className="text-[11px] font-semibold text-rose-600">Hapus</button>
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