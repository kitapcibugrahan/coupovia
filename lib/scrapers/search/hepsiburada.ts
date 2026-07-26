import { closePage, openSearchPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/hepsiburada";

const SEARCH_BASE_URL = "https://www.hepsiburada.com/ara";
const MAX_RESULTS = 5;

function parseHepsiburadaPrice(value: string): number | undefined {
  const match = value.match(/([\d.]+)(?:,(\d{2}))?\s*TL/i);
  if (!match) {
    return undefined;
  }

  const whole = match[1].replace(/\./g, "");
  const fraction = match[2] ?? "00";
  const price = Number(`${whole}.${fraction}`);
  return Number.isFinite(price) ? Math.round(price) : undefined;
}

export type HepsiburadaSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  price?: number;
};

type RawHepsiburadaSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  priceText: string;
};

export async function searchHepsiburadaProducts(query: string): Promise<HepsiburadaSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const page = await openSearchPage(`${SEARCH_BASE_URL}?q=${encodeURIComponent(trimmed)}`);

  try {
    await page.waitForSelector(selectors.productCardName, { timeout: 15_000 }).catch(() => undefined);

    const rawHits = await page.evaluate(
      ({
        listItemSelector,
        nameSelector,
        priceSelector,
        linkSelector,
        imageSelector,
        limit,
      }) => {
        const results: RawHepsiburadaSearchHit[] = [];
        const seenUrls = new Set<string>();

        for (const listing of document.querySelectorAll(listItemSelector)) {
          const link =
            listing.querySelector<HTMLAnchorElement>(linkSelector) ??
            listing.querySelector<HTMLAnchorElement>("a[href*='hepsiburada.com']");

          const url = link?.href.trim() ?? "";
          const title =
            listing.querySelector(nameSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          const thumbnail = listing.querySelector<HTMLImageElement>(imageSelector)?.src?.trim() ?? "";
          const priceText =
            listing.querySelector(priceSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";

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
        listItemSelector: selectors.productListItem,
        nameSelector: selectors.productCardName,
        priceSelector: selectors.productCardPrice,
        linkSelector: selectors.productCardLink,
        imageSelector: selectors.productCardImage,
        limit: MAX_RESULTS,
      },
    );

    return rawHits.map((hit) => ({
      title: hit.title,
      url: hit.url,
      thumbnail: hit.thumbnail,
      price: hit.priceText ? parseHepsiburadaPrice(hit.priceText) : undefined,
    }));
  } finally {
    await closePage(page);
  }
}
