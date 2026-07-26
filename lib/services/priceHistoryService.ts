import { createHash } from "crypto";
import { normalizeProductUrl } from "@/lib/services/searchService";
import { supabase } from "@/lib/supabase";

export type PriceSnapshotInput = {
  productId: string;
  store: string;
  price: number;
  currency: "TRY";
};

export type PriceHistoryPoint = {
  checked_at: string;
  price: number;
};

export type PriceHistorySummary = {
  productId: string;
  store: string;
  lowestPrice: number | null;
  highestPrice: number | null;
  averagePrice30d: number | null;
  lastUpdated: string | null;
  currentVsAveragePercent: number | null;
  isLowestRecorded: boolean;
  insight: string | null;
};

type DbPriceSnapshotRow = {
  price: number | string;
  scraped_at: string;
};

const HISTORY_DAYS = 30;

export function deriveProductId(store: string, url: string): string {
  const normalized = normalizeProductUrl(url);
  return createHash("sha256").update(`${store}:${normalized}`).digest("hex");
}

function getSinceDate(): string {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - HISTORY_DAYS);
  since.setUTCHours(0, 0, 0, 0);
  return since.toISOString();
}

function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function roundPercent(value: number): number {
  return Math.round(value);
}

export function buildPriceHistoryInsight(
  summary: Omit<PriceHistorySummary, "insight">,
  currentPrice?: number,
): string | null {
  const price = currentPrice ?? summary.lowestPrice;
  if (price == null || summary.averagePrice30d == null) {
    if (summary.isLowestRecorded && price != null) {
      return "This is the lowest recorded price in the past 30 days.";
    }

    return null;
  }

  if (summary.isLowestRecorded) {
    return "This is the lowest recorded price in the past 30 days.";
  }

  if (summary.currentVsAveragePercent != null && summary.currentVsAveragePercent > 0) {
    return `This product is currently ${summary.currentVsAveragePercent}% above its average price over the last 30 days.`;
  }

  if (summary.currentVsAveragePercent != null && summary.currentVsAveragePercent < 0) {
    return `This product is currently ${Math.abs(summary.currentVsAveragePercent)}% below its average price over the last 30 days.`;
  }

  return null;
}

function summarizeSnapshots(
  productId: string,
  store: string,
  snapshots: DbPriceSnapshotRow[],
  currentPrice?: number,
): PriceHistorySummary {
  if (snapshots.length === 0) {
    return {
      productId,
      store,
      lowestPrice: currentPrice ?? null,
      highestPrice: currentPrice ?? null,
      averagePrice30d: currentPrice ?? null,
      lastUpdated: null,
      currentVsAveragePercent: null,
      isLowestRecorded: false,
      insight: null,
    };
  }

  const prices = snapshots.map((row) => toNumber(row.price));
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const averagePrice30d = Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length);
  const lastUpdated = snapshots[snapshots.length - 1]?.scraped_at ?? null;
  const effectiveCurrentPrice = currentPrice ?? toNumber(snapshots[snapshots.length - 1].price);
  const currentVsAveragePercent =
    averagePrice30d > 0
      ? roundPercent(((effectiveCurrentPrice - averagePrice30d) / averagePrice30d) * 100)
      : null;
  const isLowestRecorded = effectiveCurrentPrice <= lowestPrice;

  const baseSummary = {
    productId,
    store,
    lowestPrice,
    highestPrice,
    averagePrice30d,
    lastUpdated,
    currentVsAveragePercent,
    isLowestRecorded,
  };

  return {
    ...baseSummary,
    insight: buildPriceHistoryInsight(baseSummary, effectiveCurrentPrice),
  };
}

export async function recordPriceSnapshotIfChanged(input: PriceSnapshotInput): Promise<void> {
  const { data: latestRows, error: latestError } = await supabase
    .from("product_price_snapshots")
    .select("price")
    .eq("product_id", input.productId)
    .eq("store", input.store)
    .order("scraped_at", { ascending: false })
    .limit(1);

  if (latestError) {
    console.error("[recordPriceSnapshotIfChanged]", latestError);
    return;
  }

  const latestPrice = latestRows?.[0] ? toNumber((latestRows[0] as DbPriceSnapshotRow).price) : null;
  if (latestPrice != null && latestPrice === input.price) {
    return;
  }

  const { error } = await supabase.from("product_price_snapshots").insert({
    product_id: input.productId,
    store: input.store,
    price: input.price,
    currency: input.currency,
    scraped_at: new Date().toISOString(),
  });

  if (error) {
    console.error("[recordPriceSnapshotIfChanged]", error);
  }
}

export async function getProductPriceHistory(
  productId: string,
  store?: string,
): Promise<PriceHistoryPoint[]> {
  let query = supabase
    .from("product_price_snapshots")
    .select("price, scraped_at")
    .eq("product_id", productId)
    .gte("scraped_at", getSinceDate())
    .order("scraped_at", { ascending: true });

  if (store) {
    query = query.eq("store", store);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[getProductPriceHistory]", error);
    return [];
  }

  return ((data ?? []) as DbPriceSnapshotRow[]).map((row) => ({
    checked_at: row.scraped_at,
    price: toNumber(row.price),
  }));
}

export async function getPriceHistorySummary(
  productId: string,
  store: string,
  currentPrice?: number,
): Promise<PriceHistorySummary> {
  const { data, error } = await supabase
    .from("product_price_snapshots")
    .select("price, scraped_at")
    .eq("product_id", productId)
    .eq("store", store)
    .gte("scraped_at", getSinceDate())
    .order("scraped_at", { ascending: true });

  if (error) {
    console.error("[getPriceHistorySummary]", error);
    return summarizeSnapshots(productId, store, [], currentPrice);
  }

  return summarizeSnapshots(productId, store, (data ?? []) as DbPriceSnapshotRow[], currentPrice);
}

export async function attachPriceHistorySummaries<
  T extends { store: string; url: string; price?: number },
>(results: T[]): Promise<Array<T & { productId: string; priceHistory: PriceHistorySummary }>> {
  return Promise.all(
    results.map(async (result) => {
      const productId = deriveProductId(result.store, result.url);
      const priceHistory = await getPriceHistorySummary(productId, result.store, result.price);

      return {
        ...result,
        productId,
        priceHistory,
      };
    }),
  );
}
