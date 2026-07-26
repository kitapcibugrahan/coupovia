import { type Page } from "playwright";
import { getBrowser } from "@/lib/scrapers/browser";

const CHROME_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const PAGE_TIMEOUT_MS = 30_000;
const VIEWPORT = { width: 1440, height: 900 };

const BLOCKED_RESOURCE_TYPES = new Set(["image", "font", "media"]);
const ALLOWED_RESOURCE_TYPES = new Set(["document", "script", "stylesheet", "xhr", "fetch", "image"]);

export async function openProductPage(url: string): Promise<Page> {
  return openPage(url, { blockImages: true });
}

export async function openSearchPage(url: string): Promise<Page> {
  return openPage(url, { blockImages: false });
}

async function openPage(url: string, options: { blockImages: boolean }): Promise<Page> {
  const browser = await getBrowser();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
    userAgent: CHROME_USER_AGENT,
  });

  await context.route("**/*", (route) => {
    const resourceType = route.request().resourceType();

    if (options.blockImages && BLOCKED_RESOURCE_TYPES.has(resourceType)) {
      void route.abort();
      return;
    }

    if (!options.blockImages && (resourceType === "font" || resourceType === "media")) {
      void route.abort();
      return;
    }

    if (!ALLOWED_RESOURCE_TYPES.has(resourceType)) {
      void route.abort();
      return;
    }

    void route.continue();
  });

  const page = await context.newPage();
  page.setDefaultTimeout(PAGE_TIMEOUT_MS);
  page.setDefaultNavigationTimeout(PAGE_TIMEOUT_MS);

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);

  return page;
}

export async function closePage(page: Page): Promise<void> {
  const context = page.context();

  await page.close().catch(() => undefined);
  await context.close().catch(() => undefined);
}
