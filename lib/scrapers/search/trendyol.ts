import { closePage, openSearchPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/trendyol";

const SEARCH_BASE_URL = "https://www.trendyol.com/sr";
const MAX_RESULTS = 5;

function parseTrendyolSearchPrice(value: string): number | undefined {
  const match = value.match(/([\d.]+)\s*TL/i);
  if (!match) {
    return undefined;
  }

  const price = Number(match[1].replace(/\./g, ""));
  return Number.isFinite(price) ? price : undefined;
}

export type TrendyolSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  price?: number;
};

type RawTrendyolSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  priceText: string;
};

export async function searchTrendyolProducts(query: string): Promise<TrendyolSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const page = await openSearchPage(`${SEARCH_BASE_URL}?q=${encodeURIComponent(trimmed)}`);

  try {
    const rawHits = await page.evaluate(
      ({ productCardSelector, brandSelector, nameSelector, priceSelector, imageSelector, limit }) => {
        const results: RawTrendyolSearchHit[] = [];
        const seenUrls = new Set<string>();

        for (const card of document.querySelectorAll<HTMLAnchorElement>(productCardSelector)) {
          const url = card.href.trim();
          const brand = card.querySelector(brandSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          const name = card.querySelector(nameSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          const title = [brand, name].filter(Boolean).join(" ").trim();
          const thumbnail = card.querySelector<HTMLImageElement>(imageSelector)?.src?.trim() ?? "";
          const priceText = card.querySelector(priceSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";

          if (!url || !title || seenUrls.has(url)) {
            continue;
          }

          seenUrls.add(url);
          results.push({ title, url, thumbnail, priceText });

          if (results.length >= limit) {
            break;
          }
        }

        return results;
      },
      {
        productCardSelector: selectors.productCard,
        brandSelector: selectors.productBrand,
        nameSelector: selectors.productName,
        priceSelector: selectors.productCardPrice,
        imageSelector: selectors.productImage,
        limit: MAX_RESULTS,
      },
    );

    return rawHits.map((hit) => ({
      title: hit.title,
      url: hit.url,
      thumbnail: hit.thumbnail,
      price: hit.priceText ? parseTrendyolSearchPrice(hit.priceText) : undefined,
    }));
  } finally {
    await closePage(page);
  }
}
