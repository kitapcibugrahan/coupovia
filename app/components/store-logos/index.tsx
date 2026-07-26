import type { ImgHTMLAttributes } from "react";

export type StoreId =
  | "trendyol"
  | "hepsiburada"
  | "amazon"
  | "n11"
  | "mediamarkt"
  | "teknosa"
  | "zara"
  | "gittigidiyor";

const storeNames: Record<StoreId, string> = {
  trendyol: "Trendyol",
  hepsiburada: "Hepsiburada",
  amazon: "Amazon",
  n11: "N11",
  mediamarkt: "MediaMarkt",
  teknosa: "Teknosa",
  zara: "Zara",
  gittigidiyor: "GittiGidiyor",
};

export function StoreLogo({
  id,
  className = "",
  ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> & {
  id: StoreId;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/logos/${id}.svg`}
      alt={`${storeNames[id]} logo`}
      className={`h-auto max-h-full w-auto max-w-full object-contain object-left ${className}`}
      {...props}
    />
  );
}

export const storeCatalog = [
  { id: "trendyol" as const, name: "Trendyol", coupons: 128, avgSavings: "18%", category: "Fashion & Home" },
  { id: "hepsiburada" as const, name: "Hepsiburada", coupons: 94, avgSavings: "15%", category: "General Retail" },
  { id: "n11" as const, name: "N11", coupons: 67, avgSavings: "12%", category: "Marketplace" },
  { id: "amazon" as const, name: "Amazon", coupons: 112, avgSavings: "20%", category: "Everything Store" },
  { id: "gittigidiyor" as const, name: "GittiGidiyor", coupons: 45, avgSavings: "10%", category: "Marketplace" },
  { id: "teknosa" as const, name: "Teknosa", coupons: 38, avgSavings: "14%", category: "Electronics" },
  { id: "mediamarkt" as const, name: "MediaMarkt", coupons: 52, avgSavings: "16%", category: "Electronics" },
  { id: "zara" as const, name: "Zara", coupons: 29, avgSavings: "22%", category: "Fashion" },
];

export function storeNameToId(name: string): StoreId {
  const map: Record<string, StoreId> = {
    Trendyol: "trendyol",
    Hepsiburada: "hepsiburada",
    "Amazon TR": "amazon",
    Amazon: "amazon",
    N11: "n11",
    MediaMarkt: "mediamarkt",
    Teknosa: "teknosa",
    Zara: "zara",
    GittiGidiyor: "gittigidiyor",
  };
  return map[name] ?? "trendyol";
}
