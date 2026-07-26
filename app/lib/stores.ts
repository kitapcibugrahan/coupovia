import { storeCatalog, storeNameToId, type StoreId } from "@/app/components/store-logos";
import { supabase } from "@/lib/supabase";

export type DbStore = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  coupon_count: number;
  featured: boolean;
};

export type FeaturedStore = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  couponCount: number;
  storeId: StoreId;
  category: string;
  avgSavings: string;
};

export type FeaturedStoresResult = {
  stores: FeaturedStore[];
  fromFallback: boolean;
};

const catalogBySlug = Object.fromEntries(storeCatalog.map((store) => [store.id, store]));

const STORE_IDS = new Set<StoreId>(storeCatalog.map((store) => store.id));

function slugToStoreId(slug: string, name: string): StoreId {
  if (STORE_IDS.has(slug as StoreId)) {
    return slug as StoreId;
  }

  return storeNameToId(name);
}

function catalogToFeaturedStore(store: (typeof storeCatalog)[number]): FeaturedStore {
  return {
    id: store.id,
    name: store.name,
    slug: store.id,
    website: null,
    couponCount: store.coupons,
    storeId: store.id,
    category: store.category,
    avgSavings: store.avgSavings,
  };
}

function dbStoreToFeatured(store: DbStore): FeaturedStore {
  const meta = catalogBySlug[store.slug as StoreId];

  return {
    id: store.id,
    name: store.name,
    slug: store.slug,
    website: store.website,
    couponCount: store.coupon_count,
    storeId: slugToStoreId(store.slug, store.name),
    category: meta?.category ?? "Online Retail",
    avgSavings: meta?.avgSavings ?? "15%",
  };
}

const fallbackStores = storeCatalog.map(catalogToFeaturedStore);

export async function getFeaturedStores(): Promise<FeaturedStoresResult> {
  try {
    const { data, error } = await supabase
      .from("stores")
      .select("id, name, slug, website, coupon_count, featured")
      .eq("featured", true)
      .order("coupon_count", { ascending: false });

    if (error) {
      throw error;
    }

    if (!data?.length) {
      return { stores: fallbackStores, fromFallback: true };
    }

    return {
      stores: data.map((store) => dbStoreToFeatured(store as DbStore)),
      fromFallback: false,
    };
  } catch (err) {
    console.error("[getFeaturedStores]", err);
    return { stores: fallbackStores, fromFallback: true };
  }
}
