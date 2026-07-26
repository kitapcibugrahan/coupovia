import type { StoreId } from "@/app/components/store-logos";
import { storeCatalog } from "@/app/components/store-logos";
import { categories } from "./categories";
import { coupons } from "./coupons";

export type CommandItemType = "store" | "coupon" | "category";

export type CommandItem = {
  id: string;
  type: CommandItemType;
  title: string;
  subtitle: string;
  href: string;
  keywords: string[];
  storeId?: StoreId;
  code?: string;
};

function storeItems(): CommandItem[] {
  return storeCatalog.map((store) => ({
    id: `store-${store.id}`,
    type: "store",
    title: store.name,
    subtitle: `${store.coupons} coupons · ${store.category}`,
    href: "#stores",
    keywords: [store.name, store.category, store.id, "store", "shop"],
    storeId: store.id,
  }));
}

function couponItems(): CommandItem[] {
  return coupons.map((coupon, i) => ({
    id: `coupon-${coupon.code}-${i}`,
    type: "coupon",
    title: coupon.title,
    subtitle: `${coupon.store} · ${coupon.discount} · ${coupon.code}`,
    href: "#coupons",
    keywords: [coupon.store, coupon.code, coupon.title, coupon.discount, "coupon", "code", "deal"],
    storeId: coupon.storeId,
    code: coupon.code,
  }));
}

function categoryItems(): CommandItem[] {
  return categories.map((cat) => ({
    id: `category-${cat.name.toLowerCase()}`,
    type: "category",
    title: cat.name,
    subtitle: `${cat.coupons} active coupons`,
    href: "#categories",
    keywords: [cat.name, "category", "browse"],
  }));
}

export const commandPaletteItems: CommandItem[] = [
  ...storeItems(),
  ...couponItems(),
  ...categoryItems(),
];

export function searchCommandPalette(query: string): CommandItem[] {
  const q = query.trim().toLowerCase();

  if (!q) {
    return [
      ...storeItems().slice(0, 4),
      ...couponItems().slice(0, 4),
      ...categoryItems().slice(0, 4),
    ];
  }

  return commandPaletteItems
    .filter((item) => {
      const haystack = [item.title, item.subtitle, ...item.keywords].join(" ").toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      const aTitle = a.title.toLowerCase().startsWith(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().startsWith(q) ? 0 : 1;
      if (aTitle !== bTitle) return aTitle - bTitle;
      return a.title.localeCompare(b.title);
    })
    .slice(0, 12);
}

export function executeCommandItem(item: CommandItem) {
  if (item.code || item.type === "store" || item.type === "category") {
    const input = document.getElementById("hero-search") as HTMLInputElement | null;
    if (input) {
      input.value = item.code ?? item.title;
      input.focus();
    }
  }

  const target = document.querySelector(item.href);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", item.href);
  } else {
    window.location.hash = item.href.slice(1);
  }
}

export const typeLabels: Record<CommandItemType, string> = {
  store: "Store",
  coupon: "Coupon",
  category: "Category",
};
