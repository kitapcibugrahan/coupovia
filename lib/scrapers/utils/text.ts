import type { Locator } from "playwright";

export async function safeText(locator: Locator): Promise<string | null> {
  const text = await locator.textContent();
  if (!text?.trim()) {
    return null;
  }

  return text.replace(/\s+/g, " ").trim();
}
