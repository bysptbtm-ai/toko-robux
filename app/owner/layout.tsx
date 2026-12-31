import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/app/lib/auth";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/");

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[200px_1fr]">
      <aside className="rounded-2xl border border-[#E2E8F0] bg-white p-3">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <nav className="mt-2 flex flex-col gap-1 text-[13px] text-[#64748B]">
          <Link href="/owner" className="rounded-lg px-2 py-1.5 hover:bg-[#F6F8FB]">Overview Pesanan</Link>
          <Link href="/owner/produk" className="rounded-lg px-2 py-1.5 hover:bg-[#F6F8FB]">Katalog &amp; Request</Link>
          <Link href="/owner/item" className="rounded-lg px-2 py-1.5 hover:bg-[#F6F8FB]">Item Limited</Link>
          <Link href="/owner/keuangan" className="rounded-lg px-2 py-1.5 hover:bg-[#F6F8FB]">Keuangan</Link>
          <Link href="/owner/member-id" className="rounded-lg px-2 py-1.5 hover:bg-[#F6F8FB]">Member ID</Link>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}