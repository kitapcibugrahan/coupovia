import { searchAmazonProducts } from "@/lib/scrapers/search/amazon";
import { searchHepsiburadaProducts } from "@/lib/scrapers/search/hepsiburada";
import { searchMediamarktProducts } from "@/lib/scrapers/search/mediamarkt";
import { searchTeknosaProducts } from "@/lib/scrapers/search/teknosa";
import { searchTrendyolProducts } from "@/lib/scrapers/search/trendyol";

export interface SearchResult {
  store: string;
  title: string;
  url: string;
  price?: number;
  thumbnail?: string;
  currency?: "TRY";
  inStock?: boolean;
}

export type StoreSearchHit = Pick<
  SearchResult,
  "title" | "url" | "price" | "thumbnail" | "currency" | "inStock"
>;

export type StoreSearcher = {
  search: (query: string) => Promise<StoreSearchHit[]>;
};

function normalizeProductTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeProductUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    parsed.search = "";
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return url.trim();
  }
}

export function dedupeSearchResults(results: SearchResult[]): SearchResult[] {
  const deduped: SearchResult[] = [];
  const seenUrls = new Set<string>();
  const titleIndex = new Map<string, number>();

  for (const result of results) {
    const urlKey = normalizeProductUrl(result.url);
    if (seenUrls.has(urlKey)) {
      continue;
    }

    const titleKey = normalizeProductTitle(result.title);
    const existingIndex = titleIndex.get(titleKey);

    if (existingIndex != null) {
      const existing = deduped[existingIndex];
      const existingPrice = existing.price ?? Number.POSITIVE_INFINITY;
      const nextPrice = result.price ?? Number.POSITIVE_INFINITY;

      if (nextPrice < existingPrice) {
        seenUrls.delete(normalizeProductUrl(existing.url));
        seenUrls.add(urlKey);
        deduped[existingIndex] = result;
      }

      continue;
    }

    seenUrls.add(urlKey);
    titleIndex.set(titleKey, deduped.length);
    deduped.push(result);
  }

  return deduped;
}

export function sortSearchResultsByPrice(results: SearchResult[]): SearchResult[] {
  return [...results].sort((left, right) => {
    const leftPrice = left.price ?? Number.POSITIVE_INFINITY;
    const rightPrice = right.price ?? Number.POSITIVE_INFINITY;

    if (leftPrice !== rightPrice) {
      return leftPrice - rightPrice;
    }

    return left.store.localeCompare(right.store);
  });
}

async function searchMediamarkt(query: string): Promise<StoreSearchHit[]> {
  try {
    return await searchMediamarktProducts(query);
  } catch (error) {
    console.error("[searchMediamarkt]", error);
    return [];
  }
}

async function searchTrendyol(query: string): Promise<StoreSearchHit[]> {
  try {
    return await searchTrendyolProducts(query);
  } catch (error) {
    console.error("[searchTrendyol]", error);
    return [];
  }
}

async function searchAmazon(query: string): Promise<StoreSearchHit[]> {
  try {
    return await searchAmazonProducts(query);
  } catch (error) {
    console.error("[searchAmazon]", error);
    return [];
  }
}

async function searchHepsiburada(query: string): Promise<StoreSearchHit[]> {
  try {
    return await searchHepsiburadaProducts(query);
  } catch (error) {
    console.error("[searchHepsiburada]", error);
    return [];
  }
}

async function searchTeknosa(query: string): Promise<StoreSearchHit[]> {
  try {
    return await searchTeknosaProducts(query);
  } catch (error) {
    console.error("[searchTeknosa]", error);
    return [];
  }
}

const SEARCHERS: Record<string, StoreSearcher> = {
  amazon: { search: searchAmazon },
  hepsiburada: { search: searchHepsiburada },
  mediamarkt: { search: searchMediamarkt },
  teknosa: { search: searchTeknosa },
  trendyol: { search: searchTrendyol },
};

export async function searchProducts(query: string): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const results = await Promise.all(
    Object.entries(SEARCHERS).map(async ([store, searcher]) => {
      const hits = await searcher.search(trimmed);
      return hits.map((hit) => ({ ...hit, store }));
    }),
  );

  return dedupeSearchResults(results.flat());
}
