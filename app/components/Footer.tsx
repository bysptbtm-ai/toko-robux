import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#08152D] px-4 pb-6 pt-9 text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
      <div className="mx-auto grid max-w-[1440px] gap-9 sm:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_1fr]">
        <div>
          <Link href="/" className="inline-flex rounded-xl bg-white px-3 py-2 text-[16px] font-black text-[#08152D]">TokoRobux</Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/75">TokoRobux adalah toko digital untuk kebutuhan Roblox — top up Robux cepat, aman, dan praktis.</p>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[.16em] text-cyan-200">Jelajahi</h3>
          <div className="mt-4 space-y-3 text-sm text-blue-100/75">
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/">Beranda</Link>
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/robux">Top Up Robux</Link>
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/request">Request</Link>
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/pesanan">Pesanan</Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[.16em] text-cyan-200">Bantuan</h3>
          <div className="mt-4 space-y-3 text-sm text-blue-100/75">
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/#faq">FAQ</Link>
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/login">Masuk</Link>
            <Link className="block transition hover:translate-x-1 hover:text-cyan-200" href="/register">Daftar</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-[1440px] flex-col gap-2 border-t border-white/10 pt-5 text-xs text-blue-100/45 sm:flex-row sm:items-center sm:justify-between">
        <span>© 2026 TokoRobux. All rights reserved.</span>
        <span>Top Up Robux • Roblox Digital Store</span>
      </div>
    </footer>
  );
}