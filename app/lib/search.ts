import { storeNameToId, type StoreId } from "@/app/components/store-logos";
import { supabase } from "@/lib/supabase";

export type ProductOffer = {
  id: string;
  price: number;
  formattedPrice: string;
  store: {
    id: string;
    name: string;
    slug: string;
    storeId: StoreId | null;
  };
};

export type ProductCoupon = {
  id: string;
  code: string;
  discountValue: number;
  discountType: string;
  formattedDiscount: string;
  expiresAt: string;
  formattedExpires: string;
  store: {
    id: string;
    name: string;
    slug: string;
    storeId: StoreId | null;
  };
};

export type ProductCashback = {
  id: string;
  providerName: string;
  cashbackPercent: number;
  formattedCashback: string;
  url: string | null;
  store: {
    id: string;
    name: string;
    slug: string;
    storeId: StoreId | null;
  };
};

export type ProductCampaign = {
  id: string;
  bankName: string;
  campaignTitle: string;
  rewardAmount: number;
  rewardType: string;
  formattedReward: string;
  startDate: string;
  endDate: string;
  formattedEndDate: string;
};

export type SearchResult = {
  product: {
    id: string;
    name: string;
    slug: string;
  } | null;
  offers: ProductOffer[];
  coupons: ProductCoupon[];
  campaigns: ProductCampaign[];
  cashbackSites: ProductCashback[];
};

type DbProduct = {
  id: string;
  name: string;
  slug: string;
};

type DbStore = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
};

type DbOfferRow = {
  id: string;
  price: number;
  stores: DbStore | DbStore[] | null;
};

type DbCouponRow = {
  id: string;
  code: string;
  discount_value: number;
  discount_type: string;
  expires_at: string;
  stores: DbStore | DbStore[] | null;
};

type DbCashbackRow = {
  id: string;
  provider_name: string;
  cashback_percent: number;
  cashback_url: string | null;
  stores: DbStore | DbStore[] | null;
};

type DbCampaignRow = {
  id: string;
  bank_name: string;
  campaign_title: string;
  reward_amount: number;
  reward_type: string;
  start_date: string;
  end_date: string;
};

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

function slugifyQuery(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

function formatPrice(price: number): string {
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(price)} TL`;
}

function formatDiscount(value: number, type: string): string {
  if (type === "percent") {
    return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)}%`;
  }

  if (type === "fixed") {
    return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)} TL`;
  }

  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)} ${type}`;
}

function formatExpiresDate(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function formatCashbackPercent(value: number): string {
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)}%`;
}

function formatCampaignReward(amount: number, type: string): string {
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(amount)} TL ${type}`;
}

function formatCampaignDate(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function resolveJoinedStore(stores: DbStore | DbStore[] | null): DbStore | null {
  if (!stores) {
    return null;
  }

  return Array.isArray(stores) ? (stores[0] ?? null) : stores;
}

function resolveStoreId(slug: string, name: string): StoreId | null {
  if (STORE_IDS.has(slug as StoreId)) {
    return slug as StoreId;
  }

  const mapped = storeNameToId(name);
  return STORE_IDS.has(mapped) ? mapped : null;
}

function resolveStore(row: DbOfferRow): DbStore | null {
  return resolveJoinedStore(row.stores);
}

function pickBestProduct(candidates: DbProduct[], query: string, slugTerm: string): DbProduct | null {
  if (!candidates.length) {
    return null;
  }

  const exactSlug = candidates.find((product) => product.slug === slugTerm);
  if (exactSlug) {
    return exactSlug;
  }

  const normalizedQuery = query.trim().toLowerCase();

  const exactName = candidates.find((product) => product.name.toLowerCase() === normalizedQuery);
  if (exactName) {
    return exactName;
  }

  const slugContains = candidates.find((product) => product.slug.includes(slugTerm));
  if (slugContains) {
    return slugContains;
  }

  return candidates[0];
}

async function findProduct(query: string): Promise<DbProduct | null> {
  const trimmed = query.trim();
  if (!trimmed) {
    return null;
  }

  const slugTerm = slugifyQuery(trimmed);
  const namePattern = `%${escapeIlikePattern(trimmed)}%`;
  const slugPattern = `%${escapeIlikePattern(slugTerm)}%`;

  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug")
    .or(`name.ilike."${namePattern}",slug.ilike."${slugPattern}"`)
    .limit(10);

  if (error) {
    throw error;
  }

  return pickBestProduct(data ?? [], trimmed, slugTerm);
}

function mapOfferRow(row: DbOfferRow): ProductOffer | null {
  const store = resolveStore(row);
  if (!store) {
    return null;
  }

  return {
    id: row.id,
    price: row.price,
    formattedPrice: formatPrice(row.price),
    store: {
      id: store.id,
      name: store.name,
      slug: store.slug,
      storeId: resolveStoreId(store.slug, store.name),
    },
  };
}

function mapCouponRow(row: DbCouponRow): ProductCoupon | null {
  const store = resolveJoinedStore(row.stores);
  if (!store) {
    return null;
  }

  return {
    id: row.id,
    code: row.code,
    discountValue: row.discount_value,
    discountType: row.discount_type,
    formattedDiscount: formatDiscount(row.discount_value, row.discount_type),
    expiresAt: row.expires_at,
    formattedExpires: formatExpiresDate(row.expires_at),
    store: {
      id: store.id,
      name: store.name,
      slug: store.slug,
      storeId: resolveStoreId(store.slug, store.name),
    },
  };
}

function mapCashbackRow(row: DbCashbackRow): ProductCashback | null {
  const store = resolveJoinedStore(row.stores);
  if (!store) {
    return null;
  }

  return {
    id: row.id,
    providerName: row.provider_name,
    cashbackPercent: row.cashback_percent,
    formattedCashback: formatCashbackPercent(row.cashback_percent),
    url: row.cashback_url,
    store: {
      id: store.id,
      name: store.name,
      slug: store.slug,
      storeId: resolveStoreId(store.slug, store.name),
    },
  };
}

function mapCampaignRow(row: DbCampaignRow): ProductCampaign {
  return {
    id: row.id,
    bankName: row.bank_name,
    campaignTitle: row.campaign_title,
    rewardAmount: row.reward_amount,
    rewardType: row.reward_type,
    formattedReward: formatCampaignReward(row.reward_amount, row.reward_type),
    startDate: row.start_date,
    endDate: row.end_date,
    formattedEndDate: formatCampaignDate(row.end_date),
  };
}

export async function getSearchResults(query: string): Promise<SearchResult> {
  const trimmed = query.trim();

  if (!trimmed) {
    return { product: null, offers: [], coupons: [], campaigns: [], cashbackSites: [] };
  }

  const product = await findProduct(trimmed);

  if (!product) {
    return { product: null, offers: [], coupons: [], campaigns: [], cashbackSites: [] };
  }

  const [offersResult, couponsResult, campaignsResult, cashbackResult] = await Promise.all([
    supabase
      .from("offers")
      .select(
        `
        id,
        price,
        stores (
          id,
          name,
          slug,
          website
        )
      `,
      )
      .eq("product_id", product.id)
      .order("price", { ascending: true }),
    supabase
      .from("coupons")
      .select(
        `
        id,
        code,
        discount_value,
        discount_type,
        expires_at,
        stores (
          id,
          name,
          slug,
          website
        )
      `,
      )
      .eq("product_id", product.id)
      .order("expires_at", { ascending: true }),
    supabase
      .from("campaigns")
      .select(
        `
        id,
        bank_name,
        campaign_title,
        reward_amount,
        reward_type,
        start_date,
        end_date
      `,
      )
      .eq("product_id", product.id)
      .order("reward_amount", { ascending: false }),
    supabase
      .from("cashback_sites")
      .select(
        `
        id,
        provider_name,
        cashback_percent,
        cashback_url,
        stores (
          id,
          name,
          slug,
          website
        )
      `,
      )
      .eq("product_id", product.id)
      .order("cashback_percent", { ascending: false }),
  ]);

  if (offersResult.error) {
    throw offersResult.error;
  }

  if (couponsResult.error) {
    throw couponsResult.error;
  }

  if (campaignsResult.error) {
    throw campaignsResult.error;
  }

  if (cashbackResult.error) {
    throw cashbackResult.error;
  }

  const offers = (offersResult.data as DbOfferRow[])
    .map(mapOfferRow)
    .filter((offer): offer is ProductOffer => offer !== null)
    .sort((a, b) => a.price - b.price);

  const coupons = (couponsResult.data as DbCouponRow[])
    .map(mapCouponRow)
    .filter((coupon): coupon is ProductCoupon => coupon !== null);

  const campaigns = (campaignsResult.data as DbCampaignRow[]).map(mapCampaignRow);

  const cashbackSites = (cashbackResult.data as DbCashbackRow[])
    .map(mapCashbackRow)
    .filter((cashback): cashback is ProductCashback => cashback !== null);

  return { product, offers, coupons, campaigns, cashbackSites };
}
