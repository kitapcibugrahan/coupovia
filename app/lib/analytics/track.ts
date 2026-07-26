import posthog from "posthog-js";
import { AnalyticsEvents, type AnalyticsEventName, type AnalyticsProperties } from "@/app/lib/analytics/events";

function sanitizeProperties(properties?: AnalyticsProperties): Record<string, string | number | boolean> | undefined {
  if (!properties) {
    return undefined;
  }

  const entries = Object.entries(properties).filter(
    (entry): entry is [string, string | number | boolean] => entry[1] != null,
  );

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export function trackEvent(name: AnalyticsEventName | string, properties?: AnalyticsProperties): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload = sanitizeProperties(properties);

  try {
    window.gtag?.("event", name, payload);
  } catch {
    // Analytics should never break the app.
  }

  try {
    window.clarity?.("event", name);
  } catch {
    // Analytics should never break the app.
  }

  try {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
      posthog.capture(name, payload);
    }
  } catch {
    // Analytics should never break the app.
  }
}

export { AnalyticsEvents };
