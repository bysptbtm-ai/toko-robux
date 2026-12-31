"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

const TABS = [
  { key: "pesanan", label: "Pesanan", href: "/owner" },
  { key: "katalog", label: "Katalog", href: "/owner/katalog" },
  { key: "harga", label: "Harga", href: "/owner/harga" },
  { key: "keuangan", label: "Keuangan", href: "/owner/keuangan" },
  { key: "member", label: "Member ID", href: "/owner/member-id" },
];

export function OwnerShell({ name, children }: { name: string; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const displayName = name?.trim() || "Owner";
  const initials = displayName.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "OW";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/owner" ? pathname === "/owner" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-[#E8ECEF] p-2.5 text-[#121518] sm:p-5 lg:p-7">
      <div className="mx-auto w-full max-w-[1340px] rounded-[34px] border border-white bg-[#F6F7F9] p-3.5 shadow-[0_24px_70px_rgba(15,23,42,0.08)] sm:p-6 lg:p-7">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F254A] text-sm font-extrabold text-[#7BB8FF] shadow-sm ring-2 ring-white">
              <span>{initials}</span>
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#7BB8FF] ring-2 ring-white" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-[#121518] sm:text-[21px]">Hello, {displayName}</h1>
              <p className="truncate text-[11px] font-medium text-slate-500">TokoRobux Command Center · Owner Access</p>
            </div>
          </div>

          <nav className="order-3 hidden w-full items-center gap-1 overflow-x-auto rounded-full border border-slate-200/75 bg-white/85 p-1.5 backdrop-blur-sm md:flex lg:order-2 lg:w-auto" aria-label="Navigasi Dashboard">
            {TABS.map((t) => (
              <Link key={t.key} href={t.href} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs transition ${isActive(t.href) ? "bg-[#7BB8FF] font-bold text-[#0F254A] shadow-sm" : "font-semibold text-slate-500 hover:text-slate-900"}`}>
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="order-2 flex items-center gap-2 lg:order-3">
            <Link href="/" className="hidden h-10 items-center rounded-full border border-slate-200/80 bg-white px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:inline-flex">Beranda</Link>
            <button type="button" onClick={() => void logout()} className="hidden h-10 items-center rounded-full bg-[#0F254A] px-4 text-xs font-bold text-white transition hover:bg-[#091730] sm:inline-flex">Keluar</button>
            <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 md:hidden" aria-label="Toggle Menu">☰</button>
          </div>
        </header>

        {open ? (
          <div className="mb-4 flex flex-col gap-2 rounded-[24px] border border-slate-200/80 bg-white p-3 md:hidden">
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((t) => (
                <Link key={t.key} href={t.href} onClick={() => setOpen(false)} className={`rounded-full px-3.5 py-2 text-xs transition ${isActive(t.href) ? "bg-[#7BB8FF] font-bold text-[#0F254A]" : "bg-slate-100 font-semibold text-slate-600"}`}>{t.label}</Link>
              ))}
            </div>
            <div className="mt-1 flex items-center gap-2 border-t border-slate-100 pt-2.5">
              <Link href="/" className="flex-1 rounded-full border border-slate-200 py-2 text-center text-xs font-bold text-slate-700">Beranda</Link>
              <button type="button" onClick={() => void logout()} className="flex-1 rounded-full bg-[#0F254A] py-2 text-xs font-bold text-white">Keluar</button>
            </div>
          </div>
        ) : null}

        <main className="space-y-5">{children}</main>
      </div>
    </div>
  );
}