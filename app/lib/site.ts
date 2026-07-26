export const siteConfig = {
  name: "Coupovia",
  tagline: "Verified Coupons & Deals",
  title: "Coupovia — Verified Coupons & Deals in Türkiye",
  description:
    "Discover verified coupon codes and real deals from Trendyol, Hepsiburada, Amazon, and 200+ partner stores across Türkiye. Free codes, updated daily.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://coupovia.com",
  locale: "en_TR",
  language: "en",
  country: "TR",
  email: "hello@coupovia.com",
  twitterHandle: "@coupovia",
  keywords: [
    "coupon codes",
    "discount codes",
    "Türkiye deals",
    "Trendyol coupons",
    "Hepsiburada coupons",
    "online shopping deals",
    "verified coupons",
    "promo codes",
  ],
} as const;

export function absoluteUrl(path = "") {
  const base = siteConfig.url.replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : path ? `/${path}` : "";
  return `${base}${normalized}`;
}
