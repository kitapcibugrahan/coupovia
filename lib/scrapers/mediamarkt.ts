import type { Page } from "playwright";
import type { ScrapedOffer } from "@/lib/scrapers/base";
import { closePage, openProductPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/mediamarkt";
import { extractJsonLd } from "@/lib/scrapers/utils/jsonld";
import { normalizePrice } from "@/lib/scrapers/utils/price";
import { safeText } from "@/lib/scrapers/utils/text";

async function extractVisibleTitle(page: Page): Promise<string | null> {
  return safeText(page.locator(selectors.title).first());
}

async function extractVisiblePrice(page: Page): Promise<number | null> {
  const brandedWhole = await safeText(page.locator(selectors.priceWhole).first());
  const brandedDecimal = await page.locator(selectors.priceDecimal).first().textContent();

  if (brandedWhole) {
    const decimalDigits = brandedDecimal?.replace(/[^\d]/g, "") ?? "";
    const combined = decimalDigits ? `${brandedWhole}${decimalDigits.padStart(2, "0")}` : brandedWhole;
    const parsed = normalizePrice(combined);
    if (parsed !== null) {
      return parsed;
    }
  }

  const priceBlock = await page.locator(selectors.priceBlock).first().textContent();
  if (priceBlock) {
    return normalizePrice(priceBlock);
  }

  return null;
}

async function extractVisibleStockStatus(page: Page): Promise<boolean | null> {
  if ((await page.locator(selectors.stock).count()) > 0) {
    return true;
  }

  if ((await page.locator(selectors.stockNotAvailable).count()) > 0) {
    return false;
  }

  const addToBasket = page.locator(selectors.stockAddToBasket);
  if ((await addToBasket.count()) > 0) {
    return (await addToBasket.getAttribute("aria-disabled")) !== "true";
  }

  return null;
}

export async function scrape(url: string): Promise<ScrapedOffer> {
  const page = await openProductPage(url);

  try {
    const jsonLd = await extractJsonLd(page, selectors.jsonLd);

    const productTitle = jsonLd.title ?? (await extractVisibleTitle(page)) ?? "Unknown product";

    const price = jsonLd.price ?? (await extractVisiblePrice(page));
    if (price === null) {
      throw new Error("MediaMarkt price not found");
    }

    const inStock = jsonLd.inStock ?? (await extractVisibleStockStatus(page)) ?? false;

    return {
      productTitle,
      price,
      currency: "TRY",
      url,
      inStock,
    };
  } finally {
    await closePage(page);
  }
}
