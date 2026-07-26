import { chromium, type Browser } from "playwright";

const BROWSER_TIMEOUT_MS = 30_000;

let browser: Browser | null = null;
let browserPromise: Promise<Browser> | null = null;

async function launchBrowser(): Promise<Browser> {
  const instance = await chromium.launch({
    headless: true,
    timeout: BROWSER_TIMEOUT_MS,
  });

  instance.on("disconnected", () => {
    browser = null;
    browserPromise = null;
  });

  browser = instance;
  return instance;
}

export async function getBrowser(): Promise<Browser> {
  if (browser?.isConnected()) {
    return browser;
  }

  if (browserPromise) {
    return browserPromise;
  }

  browserPromise = launchBrowser()
    .then((instance) => {
      browserPromise = null;
      return instance;
    })
    .catch((error) => {
      browser = null;
      browserPromise = null;
      throw error;
    });

  return browserPromise;
}

export async function closeBrowser(): Promise<void> {
  browserPromise = null;

  if (browser) {
    await browser.close().catch(() => undefined);
    browser = null;
  }
}
