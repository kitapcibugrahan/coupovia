export interface ScrapedOffer {
  productTitle: string;
  price: number;
  currency: "TRY";
  url: string;
  inStock: boolean;
}

export type Scraper = {
  scrape: (url: string) => Promise<ScrapedOffer>;
};

export async function createMockOffer(
  url: string,
  productTitle: string,
  price: number,
  inStock = true,
): Promise<ScrapedOffer> {
  return {
    productTitle,
    price,
    currency: "TRY",
    url,
    inStock,
  };
}
