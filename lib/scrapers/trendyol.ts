import type { Page } from "playwright";
import type { ScrapedOffer } from "@/lib/scrapers/base";
import { closePage, openProductPage } from "@/lib/scrapers/page";
import { selectors } from "@/lib/scrapers/selectors/trendyol";
import { extractJsonLd } from "@/lib/scrapers/utils/jsonld";
import { normalizePrice } from "@/lib/scrapers/utils/price";
import { safeText } from "@/lib/scrapers/utils/text";

function parseTrendyolPrice(value: string): number | null {
  const tlMatch = value.match(/([\d.]+)\s*TL/i);
  if (tlMatch) {
    const price = Number(tlMatch[1].replace(/\./g, ""));
    if (Number.isFinite(price)) {
      return price;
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

  return parseTrendyolPrice(priceText);
}

async function extractVisibleStockStatus(page: Page): Promise<boolean | null> {
  const addToCart = page.locator(selectors.addToCartButton).first();

  if ((await addToCart.count()) === 0) {
    return null;
  }

  if (await addToCart.isDisabled()) {
    return false;
  }

  const buttonText = await addToCart.textContent();
  if (buttonText && /tükendi|stokta yok|satışa kapalı/i.test(buttonText)) {
    return false;
  }

  const buyNow = page.locator(selectors.buyNowButton).first();
  if ((await buyNow.count()) > 0 && (await buyNow.isDisabled())) {
    return false;
  }

  return true;
}

export async function scrape(url: string): Promise<ScrapedOffer> {
  const page = await openProductPage(url);

  try {
    const jsonLd = await extractJsonLd(page, selectors.jsonLd);

    const productTitle = jsonLd.title ?? (await extractVisibleTitle(page)) ?? "Unknown product";

    const price = jsonLd.price ?? (await extractVisiblePrice(page));
    if (price === null) {
      throw new Error("Trendyol price not found");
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
