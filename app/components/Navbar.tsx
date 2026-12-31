import Link from "next/link";
import { getCurrentUser } from "@/app/lib/auth";
import { LogoutButton } from "./LogoutButton";

const NAV = [
  { label: "Beranda", href: "/", icon: "⌂" },
  { label: "Top Up Robux", href: "/robux", icon: "▦" },
  { label: "Item Roblox", href: "/item-roblox", icon: "◆" },
  { label: "Pesanan", href: "/pesanan", icon: "⌕" },
];

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-[0_4px_20px_rgba(19,43,82,.06)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-xl p-1 transition hover:-translate-y-0.5">
          <span className="rounded-xl bg-gradient-to-br from-[#2168E8] to-[#18B6D8] px-3 py-2 text-[16px] font-black text-white">TokoRobux</span>
        </Link>

        <form action="/item-roblox" className="ml-1 hidden min-w-0 flex-1 md:block">
          <label className="flex h-11 items-center gap-3 rounded-xl border border-slate-200 bg-[#F4F6FA] px-4 text-slate-500 transition focus-within:border-blue-300 focus-within:bg-white">
            <span aria-hidden="true">⌕</span>
            <input name="q" placeholder="Cari Robux atau item Roblox..." className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
            <button type="submit" className="rounded-lg bg-[#2168E8] px-3 py-1.5 text-xs font-bold text-white">Cari</button>
          </label>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {user ? (
            <>
              {user.role === "OWNER" ? (
                <Link href="/owner" className="hidden rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 sm:inline-flex">Panel Owner</Link>
              ) : null}
              <span className="hidden max-w-[120px] truncate text-xs font-bold text-slate-700 sm:inline-flex">{user.name}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-extrabold text-[#2168E8] transition hover:bg-blue-50">Masuk</Link>
              <Link href="/register" className="rounded-xl bg-gradient-to-r from-[#2168E8] to-[#18B6D8] px-4 py-2.5 text-sm font-black text-white shadow-[0_4px_0_#164DA8,0_9px_20px_rgba(33,104,232,.18)] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none">Daftar</Link>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-white">
        <nav className="mx-auto hidden max-w-[1440px] items-center gap-1 px-4 py-2 sm:px-6 lg:flex lg:px-8">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-[13px] font-bold text-slate-600 transition hover:bg-[#F1F6FF] hover:text-[#2168E8]">
              <span className="text-base" aria-hidden="true">{n.icon}</span>{n.label}
            </Link>
          ))}
          <span className="ml-auto text-[11px] font-semibold text-slate-400">Robux • Item Roblox • TokoRobux</span>
        </nav>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#F8FAFD] px-3 text-[12px] font-bold text-slate-600">{n.label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}