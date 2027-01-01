/* eslint-disable @next/next/no-img-element */
"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Item = { id: string; name: string; desc: string; image: string; price: number; stock: number };

export function ItemList({ items, initialQ = "" }: { items: Item[]; initialQ?: string }) {
  const [q, setQ] = useState(initialQ);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((it) => it.name.toLowerCase().includes(s) || it.desc.toLowerCase().includes(s)) : items;
  }, [q, items]);

  return (
    <main className="min-h-screen bg-[#F3F7FD] pb-16">
      <section className="px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-5 text-center">
            <p className="text-[10px] font-black tracking-[.2em] text-[#2875F5]">KATALOG</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[#17243C] sm:text-3xl">Item Limited Roblox</h1>
            <p className="mt-2 text-sm text-slate-500">Koleksi item limited pilihan.</p>
          </div>

          <div className="mx-auto mb-5 max-w-[420px]">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari item..." className="w-full rounded-xl border border-[#E1E7F5] bg-white px-4 py-2.5 text-[13px] outline-none focus:border-[#2875F5]" />
          </div>

          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#C9D6EE] bg-white/70 p-8 text-center text-[13px] text-slate-500">Belum ada item limited. Item akan tampil setelah ditambahkan lewat panel owner.</p>
          ) : list.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Item tidak ditemukan.</p>
          ) : (
            <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((it) => (
                <div key={it.id} className="sobuxx-hover overflow-hidden rounded-2xl border border-[#DDE7F7] bg-white shadow-[0_8px_22px_rgba(19,43,82,.06)]">
                  <div className="relative aspect-square bg-[#EEF3FB]">
                    {it.image ? (
                      it.image.startsWith("data:")
                        ? <img src={it.image} alt={it.name} className="h-full w-full object-contain p-3" />
                        : <Image src={it.image} alt={it.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-contain p-3" />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <p className="text-[13px] font-black text-[#17243C]">{it.name}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{it.desc}</p>
                    <p className="mt-2 text-[13px] font-black text-[#2168E8]">{it.price > 0 ? "Rp " + it.price.toLocaleString("id-ID") : "Harga menyusul"}</p>
                    <p className={`mt-1 text-[11px] font-semibold ${it.stock > 0 ? "text-emerald-600" : "text-rose-600"}`}>{it.stock > 0 ? "Stok: " + it.stock : "Stok habis"}</p>
                    <span className="mt-2 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Perlu konfirmasi</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
