import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/auth";
import { RequestForm } from "./RequestForm";

export const dynamic = "force-dynamic";

export default async function RequestPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const requests = await prisma.topupRequest.findMany({ where: { userId: user.id, deletedAt: null }, orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Request</p>
        <h1 className="mt-1 text-[22px] font-bold text-[#121518]">Request Top Up Robux</h1>
        <p className="mt-1 text-[12px] text-[#64748B]">Tidak menemukan paket yang cocok? Kirim request jumlah Robux.</p>
        <RequestForm />
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm font-bold text-[#121518]">Request saya</p>
        {requests.length === 0 ? <p className="mt-2 text-[12px] text-[#64748B]">Belum ada request.</p> : (
          <ul className="mt-2 space-y-2">
            {requests.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-3 py-2 text-[12px]">
                <span className="font-semibold">{r.requestNumber}</span>
                <span>{r.robuxAmount} R$ - @{r.robloxUsername}</span>
                <span className="text-[#64748B]">{r.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}