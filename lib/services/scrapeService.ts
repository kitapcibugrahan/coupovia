import type { Scraper, ScrapedOffer } from "@/lib/scrapers/base";
import * as amazon from "@/lib/scrapers/amazon";
import * as hepsiburada from "@/lib/scrapers/hepsiburada";
import * as mediamarkt from "@/lib/scrapers/mediamarkt";
import * as teknosa from "@/lib/scrapers/teknosa";
import * as trendyol from "@/lib/scrapers/trendyol";
import {
  deriveProductId,
  recordPriceSnapshotIfChanged,
} from "@/lib/services/priceHistoryService";

const SCRAPERS: Record<string, Scraper> = {
  amazon,
  mediamarkt,
  trendyol,
  hepsiburada,
  teknosa,
};

export async function scrapeOffer(store: string, url: string): Promise<ScrapedOffer> {
  const scraper = SCRAPERS[store];

  if (!scraper) {
    throw new Error("Store not found");
  }

  try {
    const scraped = await scraper.scrape(url);
    const productId = deriveProductId(store, scraped.url);

    await recordPriceSnapshotIfChanged({
      productId,
      store,
      price: scraped.price,
      currency: scraped.currency,
    });

    return scraped;
  } catch {
    throw new Error("Scrape failed");
  }
}
