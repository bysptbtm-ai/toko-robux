import Image from "next/image";
import Link from "next/link";
import { HomeCarousel } from "@/app/components/HomeCarousel";

const SLIDES = [
  { id: "slide-1", image: "/image/slides/slide-01-roblox-world.webp", alt: "Toko Robux - dunia Roblox", href: "/robux" },
  { id: "slide-2", image: "/image/slides/slide-02-killua-brand.webp", alt: "Toko Robux", href: "/robux" },
  { id: "slide-3", image: "/image/slides/slide-03-gold-premium.webp", alt: "Koleksi premium", href: "/item-roblox" },
  { id: "slide-4", image: "/image/slides/slide-04-promo-robux.webp", alt: "Promo top up Robux", href: "/robux" },
];

export default function HomePage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F8FAFF] text-[#17243C]">
      <HomeCarousel slides={SLIDES} />

      <section id="kategori" className="px-4 pb-10 pt-3 sm:px-6 sm:pt-7 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-5 text-center">
            <p className="text-[10px] font-black tracking-[.2em] text-[#2875F5]">JELAJAHI TOKOROBUX</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[#17243C] sm:text-3xl">Cari yang kamu butuhkan</h1>
            <p className="mt-2 text-sm text-slate-500">Pilih kategori untuk mulai berbelanja.</p>
          </div>
          <div className="mx-auto flex max-w-[1320px] flex-col gap-4 sm:gap-5">
            <Link href="/robux" aria-label="Top Up Robux" className="sobuxx-hover block overflow-hidden rounded-xl sm:rounded-2xl">
              <Image src="/image/categories/sobuxx-top-up-robux.webp" alt="Top Up Robux" width={1692} height={402} className="block h-auto w-full" />
            </Link>
            <Link href="/item-roblox" aria-label="Item Roblox" className="sobuxx-hover block overflow-hidden rounded-xl sm:rounded-2xl">
              <Image src="/image/categories/sobuxx-item-roblox.webp" alt="Item Roblox" width={1692} height={395} className="block h-auto w-full" />
            </Link>
          </div>
        </div>
      </section>

      <section id="faq" className="px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[900px]">
          <h2 className="text-center text-2xl font-black text-[#17243C]">Pertanyaan umum</h2>
          <div className="mt-5 space-y-3">
            {[
              ["Bagaimana cara top up Robux?", "Pilih paket di halaman Top Up, isi username Roblox, lalu bayar via QRIS atau VA."],
              ["Pembayaran apa saja yang tersedia?", "QRIS dan Virtual Account melalui Midtrans."],
              ["Berapa lama pesanan diproses?", "Setelah pembayaran terverifikasi, pesanan diproses otomatis."],
            ].map(([q, a]) => (
              <div key={q} className="rounded-2xl border border-[#DDE7F7] bg-white p-4">
                <p className="text-[13px] font-bold text-[#17243C]">{q}</p>
                <p className="mt-1 text-[12px] text-slate-500">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}