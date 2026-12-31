import { prisma } from "./db";

export async function getPriceSettings() {
  const rows = await prisma.setting.findMany({ where: { key: { in: ["price_per_robux", "normal_per_robux"] } } });
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    pricePerRobux: Number(map.price_per_robux ?? 150) || 150,
    normalPerRobux: Number(map.normal_per_robux ?? 200) || 200,
  };
}

export async function setPriceSettings(pricePerRobux: number, normalPerRobux: number) {
  await prisma.setting.upsert({ where: { key: "price_per_robux" }, update: { value: String(pricePerRobux) }, create: { key: "price_per_robux", value: String(pricePerRobux) } });
  await prisma.setting.upsert({ where: { key: "normal_per_robux" }, update: { value: String(normalPerRobux) }, create: { key: "normal_per_robux", value: String(normalPerRobux) } });
}