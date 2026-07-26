import { closePage, openSearchPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/mediamarkt";

const SEARCH_BASE_URL = "https://www.mediamarkt.com.tr/tr/search.html";
const MAX_RESULTS = 5;

export type MediamarktSearchHit = {
  title: string;
  url: string;
  thumbnail: string;
};

export async function searchMediamarktProducts(query: string): Promise<MediamarktSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const page = await openSearchPage(`${SEARCH_BASE_URL}?query=${encodeURIComponent(trimmed)}`);

  try {
    return await page.evaluate(
      ({ productLinkSelector, productImageLinkSelector, limit }) => {
        const thumbnailsByUrl = new Map<string, string>();

        for (const imageLink of document.querySelectorAll<HTMLAnchorElement>(productImageLinkSelector)) {
          const thumbnail = imageLink.querySelector("img")?.src?.trim();
          if (thumbnail) {
            thumbnailsByUrl.set(imageLink.href, thumbnail);
          }
        }

        const results: MediamarktSearchHit[] = [];
        const seenUrls = new Set<string>();

        for (const link of document.querySelectorAll<HTMLAnchorElement>(productLinkSelector)) {
          const url = link.href.trim();
          const title = link.textContent?.replace(/\s+/g, " ").trim() ?? "";

          if (!url || !title || seenUrls.has(url)) {
            continue;
          }

          seenUrls.add(url);
          results.push({
            title,
            url,
            thumbnail: thumbnailsByUrl.get(url) ?? "",
          });

          if (results.length >= limit) {
            break;
          }
        }

        return results;
      },
      {
        productLinkSelector: selectors.productLink,
        productImageLinkSelector: selectors.productImageLink,
        limit: MAX_RESULTS,
      },
    );
  } finally {
    await closePage(page);
  }
}
