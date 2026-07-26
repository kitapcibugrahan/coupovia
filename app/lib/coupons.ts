import { storeNameToId, type StoreId } from "@/app/components/store-logos";
import { supabase } from "@/lib/supabase";

export type Coupon = {
  id: string;
  store: string;
  storeId: StoreId;
  title: string;
  code: string;
  discount: string;
  expires: string;
  daysLeft: number;
  featured?: boolean;
  description?: string;
};

export type LatestCouponsResult = {
  coupons: Coupon[];
  fromFallback: boolean;
};

type DbLatestCouponRow = {
  id: string;
  title: string;
  code: string;
  discount: string;
  expires_at: string;
  featured: boolean;
  stores:
    | {
        name: string;
        slug: string;
      }
    | {
        name: string;
        slug: string;
      }[]
    | null;
};

function resolveStore(row: DbLatestCouponRow) {
  if (!row.stores) {
    return null;
  }

  return Array.isArray(row.stores) ? (row.stores[0] ?? null) : row.stores;
}

const STORE_IDS = new Set<StoreId>([
  "trendyol",
  "hepsiburada",
  "amazon",
  "n11",
  "mediamarkt",
  "teknosa",
  "zara",
  "gittigidiyor",
]);

function slugToStoreId(slug: string, name: string): StoreId {
  if (STORE_IDS.has(slug as StoreId)) {
    return slug as StoreId;
  }

  return storeNameToId(name);
}

function formatExpiry(expiresAt: string): { expires: string; daysLeft: number } {
  const ms = new Date(expiresAt).getTime() - Date.now();
  const daysLeft = Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));

  if (daysLeft <= 0) {
    return { expires: "Today only", daysLeft: 1 };
  }

  if (daysLeft === 1) {
    return { expires: "1 day left", daysLeft: 1 };
  }

  if (daysLeft <= 6) {
    return { expires: `${daysLeft} days left`, daysLeft };
  }

  if (daysLeft === 7) {
    return { expires: "1 week left", daysLeft: 7 };
  }

  if (daysLeft <= 13) {
    return { expires: `${daysLeft} days left`, daysLeft };
  }

  if (daysLeft <= 15) {
    return { expires: "2 weeks left", daysLeft: daysLeft };
  }

  return { expires: `${daysLeft} days left`, daysLeft };
}

function dbCouponToCoupon(row: DbLatestCouponRow): Coupon | null {
  const store = resolveStore(row);
  if (!store) {
    return null;
  }

  const { expires, daysLeft } = formatExpiry(row.expires_at);

  return {
    id: row.id,
    store: store.name,
    storeId: slugToStoreId(store.slug, store.name),
    title: row.title,
    code: row.code,
    discount: row.discount,
    expires,
    daysLeft,
    featured: row.featured,
  };
}

export const coupons: Coupon[] = [
  {
    id: "fallback-trendyol-moda20",
    store: "Trendyol",
    storeId: "trendyol",
    title: "20% off fashion & home",
    code: "MODA20",
    discount: "20% OFF",
    expires: "3 days left",
    daysLeft: 3,
  },
  {
    id: "fallback-hepsiburada-hb150",
    store: "Hepsiburada",
    storeId: "hepsiburada",
    title: "₺150 off orders over ₺750",
    code: "HB150",
    discount: "₺150 OFF",
    expires: "5 days left",
    daysLeft: 5,
  },
  {
    id: "fallback-amazon-shipfree",
    store: "Amazon TR",
    storeId: "amazon",
    title: "Free shipping on electronics",
    code: "SHIPFREE",
    discount: "FREE SHIP",
    expires: "1 week left",
    daysLeft: 7,
  },
  {
    id: "fallback-n11-deal15",
    store: "N11",
    storeId: "n11",
    title: "15% off selected categories",
    code: "N11DEAL15",
    discount: "15% OFF",
    expires: "2 days left",
    daysLeft: 2,
  },
  {
    id: "fallback-trendyol-gunun25",
    store: "Trendyol",
    storeId: "trendyol",
    title: "Extra 25% off select brands — today only",
    code: "GUNUN25",
    discount: "25% OFF",
    expires: "Today only",
    daysLeft: 1,
    featured: true,
    description:
      "Exclusive daily deal on fashion, shoes, and accessories. Valid on participating brands.",
  },
  {
    id: "fallback-mediamarkt-mm10tv",
    store: "MediaMarkt",
    storeId: "mediamarkt",
    title: "10% off TVs & audio",
    code: "MM10TV",
    discount: "10% OFF",
    expires: "4 days left",
    daysLeft: 4,
  },
  {
    id: "fallback-teknosa-tek200",
    store: "Teknosa",
    storeId: "teknosa",
    title: "₺200 off laptops",
    code: "TEK200",
    discount: "₺200 OFF",
    expires: "6 days left",
    daysLeft: 6,
  },
  {
    id: "fallback-zara-zara22",
    store: "Zara",
    storeId: "zara",
    title: "22% off new season",
    code: "ZARA22",
    discount: "22% OFF",
    expires: "1 week left",
    daysLeft: 7,
  },
];

const fallbackLatestCoupons = coupons.filter((coupon) => !coupon.featured).slice(0, 4);

export const featuredDeal = coupons.find((coupon) => coupon.featured) ?? coupons[0];

export async function getLatestCoupons(): Promise<LatestCouponsResult> {
  try {
    const { data, error } = await supabase
      .from("coupons")
      .select(
        `
        id,
        title,
        code,
        discount,
        expires_at,
        featured,
        stores (
          name,
          slug
        )
      `,
      )
      .eq("verified", true)
      .eq("featured", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(4);

    if (error) {
      throw error;
    }

    const mapped = (data as DbLatestCouponRow[])
      .map(dbCouponToCoupon)
      .filter((coupon): coupon is Coupon => coupon !== null);

    if (!mapped.length) {
      return { coupons: fallbackLatestCoupons, fromFallback: true };
    }

    return { coupons: mapped, fromFallback: false };
  } catch (err) {
    console.error("[getLatestCoupons]", err);
    return { coupons: fallbackLatestCoupons, fromFallback: true };
  }
}
