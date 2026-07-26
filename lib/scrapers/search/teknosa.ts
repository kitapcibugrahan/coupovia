import { closePage, openSearchPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/teknosa";

const SEARCH_BASE_URL = "https://www.teknosa.com/arama/";
const MAX_RESULTS = 5;

function parseTeknosaPrice(value: string): number | undefined {
  const cleaned = value.replace(/\s+/g, " ").trim();
  const match = cleaned.match(/([\d.]+)(?:,(\d{2}))?\s*TL/i);

  if (!match) {
    return undefined;
  }

  const whole = match[1].replace(/\./g, "");
  const fraction = match[2] ?? "00";
  const price = Number(`${whole}.${fraction}`);

  return Number.isFinite(price) ? Math.round(price) : undefined;
}

export type TeknosaSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  price?: number;
};

type RawTeknosaSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
  priceText: string;
  dataPrice: string;
};

export async function searchTeknosaProducts(query: string): Promise<TeknosaSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const page = await openSearchPage(`${SEARCH_BASE_URL}?s=${encodeURIComponent(trimmed)}`);

  try {
    await page.waitForSelector(selectors.searchResult, { timeout: 15_000 }).catch(() => undefined);

    const rawHits = await page.evaluate(
      ({
        resultSelector,
        linkSelector,
        titleSelector,
        priceSelector,
        productItemSelector,
        imageSelector,
        limit,
      }) => {
        const results: RawTeknosaSearchHit[] = [];
        const seenUrls = new Set<string>();

        for (const card of document.querySelectorAll(resultSelector)) {
          const link = card.querySelector<HTMLAnchorElement>(linkSelector);
          const url = link?.href.trim() ?? "";
          const productItem = card.querySelector(productItemSelector);
          const title =
            productItem?.getAttribute("data-product-name") ??
            card.querySelector(titleSelector)?.textContent?.replace(/\s+/g, " ").trim() ??
            "";
          const thumbnail = card.querySelector<HTMLImageElement>(imageSelector)?.src?.trim() ?? "";
          const priceText =
            card.querySelector(priceSelector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          const dataPrice = productItem?.getAttribute("data-product-price") ?? "";

          if (!url || !title || seenUrls.has(url)) {
            continue;
          }

          seenUrls.add(url);
          results.push({ title, url, thumbnail, priceText, dataPrice });

          if (results.length >= limit) {
            break;
          }
        }

        return results;
      },
      {
        resultSelector: selectors.searchResult,
        linkSelector: selectors.searchLink,
        titleSelector: selectors.searchTitle,
        priceSelector: selectors.searchPrice,
        productItemSelector: selectors.searchProductItem,
        imageSelector: selectors.searchImage,
        limit: MAX_RESULTS,
      },
    );

    return rawHits.map((hit) => {
      const dataPrice = hit.dataPrice ? Number(hit.dataPrice) : undefined;
      const parsedDataPrice =
        dataPrice != null && Number.isFinite(dataPrice) ? Math.round(dataPrice) : undefined;

      return {
        title: hit.title,
        url: hit.url.split("?")[0],
        thumbnail: hit.thumbnail,
        price: parsedDataPrice ?? (hit.priceText ? parseTeknosaPrice(hit.priceText) : undefined),
      };
    });
  } finally {
    await closePage(page);
  }
}
