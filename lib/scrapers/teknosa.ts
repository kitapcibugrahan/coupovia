import type { Page } from "playwright";
import type { ScrapedOffer } from "@/lib/scrapers/base";
import { closePage, openProductPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/teknosa";
import { extractJsonLd } from "@/lib/scrapers/utils/jsonld";
import { normalizePrice } from "@/lib/scrapers/utils/price";
import { safeText } from "@/lib/scrapers/utils/text";

function parseTeknosaPrice(value: string): number | null {
  const cleaned = value.replace(/\s+/g, " ").trim();
  const match = cleaned.match(/([\d.]+)(?:,(\d{2}))?\s*TL/i);

  if (match) {
    const whole = match[1].replace(/\./g, "");
    const fraction = match[2] ?? "00";
    const price = Number(`${whole}.${fraction}`);

    if (Number.isFinite(price)) {
      return Math.round(price);
    }
  }

  return normalizePrice(value);
}

async function extractVisibleTitle(page: Page): Promise<string | null> {
  return safeText(page.locator(selectors.title).first());
}

async function extractVisiblePrice(page: Page): Promise<number | null> {
  const priceText = await safeText(page.locator(selectors.price).first());
  if (!priceText) {
    return null;
  }

  return parseTeknosaPrice(priceText);
}

async function extractVisibleStockStatus(page: Page): Promise<boolean | null> {
  if ((await page.locator(selectors.stockUnavailable).count()) > 0) {
    return false;
  }

  const addToCart = page.locator(selectors.addToCartButton).first();
  if ((await addToCart.count()) === 0) {
    return null;
  }

  if (await addToCart.isDisabled()) {
    return false;
  }

  const buttonText = await addToCart.textContent();
  if (buttonText && /tükendi|stokta yok|mevcut değil|satışta değil/i.test(buttonText)) {
    return false;
  }

  return true;
}

export async function scrape(url: string): Promise<ScrapedOffer> {
  const page = await openProductPage(url);

  try {
    await page.waitForSelector(selectors.title, { timeout: 15_000 }).catch(() => undefined);

    const jsonLd = await extractJsonLd(page, selectors.jsonLd);

    const productTitle = jsonLd.title ?? (await extractVisibleTitle(page)) ?? "Unknown product";

    const price = jsonLd.price ?? (await extractVisiblePrice(page));
    if (price === null) {
      throw new Error("Teknosa price not found");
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
