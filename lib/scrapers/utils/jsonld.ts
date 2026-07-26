import type { Page } from "playwright";
import { isAvailable } from "@/lib/scrapers/utils/stock";

export type JsonLdProductData = {
  title: string | null;
  price: number | null;
  inStock: boolean | null;
};

type RawJsonLdProductData = {
  title: string | null;
  price: number | null;
  availability: string | null;
};

export async function extractJsonLd(page: Page, jsonLdSelector: string): Promise<JsonLdProductData> {
  const raw = await page.evaluate((selector) => {
    const result: RawJsonLdProductData = {
      title: null,
      price: null,
      availability: null,
    };

    for (const script of document.querySelectorAll(selector)) {
      try {
        const data = JSON.parse(script.textContent ?? "") as unknown;
        const queue: unknown[] = [data];

        while (queue.length > 0) {
          const node = queue.shift();
          if (!node || typeof node !== "object") {
            continue;
          }

          if (Array.isArray(node)) {
            queue.push(...node);
            continue;
          }

          const record = node as Record<string, unknown>;
          const typeValue = record["@type"];
          const types = Array.isArray(typeValue) ? typeValue : typeValue ? [typeValue] : [];

          if (types.includes("Product")) {
            if (!result.title && typeof record.name === "string" && record.name.trim()) {
              result.title = record.name.trim();
            }

            const offers = record.offers as
              | { price?: number | string; availability?: string }
              | { price?: number | string; availability?: string }[]
              | undefined;
            const offer = Array.isArray(offers) ? offers[0] : offers;

            if (result.price === null) {
              const price = Number(offer?.price);
              if (Number.isFinite(price)) {
                result.price = Math.round(price);
              }
            }

            if (result.availability === null && offer?.availability) {
              result.availability = offer.availability;
            }
          }

          if (types.includes("BuyAction") && record.object) {
            queue.push(record.object);
          }

          queue.push(...Object.values(record));
        }
      } catch {
        continue;
      }
    }

    return result;
  }, jsonLdSelector);

  return {
    title: raw.title,
    price: raw.price,
    inStock: isAvailable(raw.availability),
  };
}
