import { getPriceSettings } from "@/app/lib/settings";
import { HargaForm } from "./HargaForm";

export const dynamic = "force-dynamic";

export default async function OwnerHargaPage() {
  const s = await getPriceSettings();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#2168E8]">Keuangan</p>
        <h1 className="mt-1 text-[32px] font-bold text-[#121518]">Atur Harga</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">Atur price list Robux. Perubahan langsung dipakai saat checkout.</p>
      </div>
      <HargaForm pricePerRobux={s.pricePerRobux} normalPerRobux={s.normalPerRobux} />
    </div>
  );
}