import { closePage, openSearchPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/amazon";

const SEARCH_BASE_URL = "https://www.amazon.com.tr/s";
const MAX_RESULTS = 5;

function parseAmazonPrice(value: string): number | undefined {
  const cleaned = value.replace(/\s+/g, " ").trim();
  const match = cleaned.match(/([\d.]+)(?:,(\d{2}))?\s*(?:TL|₺)?/i);

  if (!match) {
    return undefined;
  }

  const whole = match[1].replace(/\./g, "");
  const fraction = match[2] ?? "00";
  const price = Number(`${whole}.${fraction}`);

  return Number.isFinite(price) ? Math.round(price) : undefined;
}

export type AmazonSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  price?: number;
};

type RawAmazonSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  priceText: string;
};

export async function searchAmazonProducts(query: string): Promise<AmazonSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const page = await openSearchPage(`${SEARCH_BASE_URL}?k=${encodeURIComponent(trimmed)}`);

  try {
    await page.waitForSelector(selectors.searchResult, { timeout: 15_000 }).catch(() => undefined);

    const rawHits = await page.evaluate(
      ({ resultSelector, titleSelector, priceSelector, imageSelector, limit }) => {
        const results: RawAmazonSearchHit[] = [];
        const seenUrls = new Set<string>();

        for (const item of document.querySelectorAll(resultSelector)) {
          const link = item.querySelector<HTMLAnchorElement>(titleSelector);
          const url = link?.href.trim() ?? "";
          const title = link?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          const thumbnail = item.querySelector<HTMLImageElement>(imageSelector)?.src?.trim() ?? "";
          const priceText =
            item.querySelector(priceSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";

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
        resultSelector: selectors.searchResult,
        titleSelector: selectors.searchTitleLink,
        priceSelector: selectors.searchPrice,
        imageSelector: selectors.searchImage,
        limit: MAX_RESULTS,
      },
    );

    return rawHits.map((hit) => ({
      title: hit.title,
      url: hit.url,
      thumbnail: hit.thumbnail,
      price: hit.priceText ? parseAmazonPrice(hit.priceText) : undefined,
    }));
  } finally {
    await closePage(page);
  }
}
