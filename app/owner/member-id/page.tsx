import { prisma } from "@/app/lib/db";

export const dynamic = "force-dynamic";

export default async function OwnerMemberIdPage() {
  const users = await prisma.user.findMany({
    where: { role: "BUYER", deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Owner</p>
        <h1 className="mt-1 text-[26px] font-bold text-[#121518]">Member ID</h1>
        <p className="mt-1 text-[12px] text-[#64748B]">Daftar buyer terdaftar beserta ID member-nya.</p>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        {users.length === 0 ? <p className="text-[13px] text-[#64748B]">Belum ada member.</p> : (
          <table className="w-full text-left text-[12px]">
            <thead className="text-[#64748B]"><tr><th className="py-2">Member ID</th><th>Nama</th><th>Email</th><th>Pesanan</th><th>Terdaftar</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-[#E2E8F0]">
                  <td className="py-2 font-mono text-[11px]">{u.id}</td>
                  <td className="font-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u._count.orders}</td>
                  <td>{u.createdAt.toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}