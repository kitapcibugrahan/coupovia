import { headers } from "next/headers";
import { NextResponse } from "next/server";
import {
  isValidProductUrl,
  resolveProductPurchaseUrl,
} from "@/lib/affiliate/purchaseLink";
import { recordProductOfferClick } from "@/lib/services/clickTrackingService";

function parseRecommendationRank(value: string | null): number | null {
  if (!value) {
    return null;
  }

  const rank = Number.parseInt(value, 10);

  if (!Number.isFinite(rank) || rank < 1) {
    return null;
  }

  return rank;
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const store = searchParams.get("store")?.trim();
  const title = searchParams.get("title")?.trim();
  const url = searchParams.get("url")?.trim();
  const recommendationRank = parseRecommendationRank(searchParams.get("rank"));

  if (!store || !title || !url || recommendationRank == null || !isValidProductUrl(url)) {
    return NextResponse.json({ error: "Invalid purchase link." }, { status: 400 });
  }

  const requestHeaders = await headers();

  await recordProductOfferClick({
    store,
    productTitle: title,
    productUrl: url,
    recommendationRank,
    userAgent: requestHeaders.get("user-agent"),
    referrer: requestHeaders.get("referer"),
  });

  const destination = await resolveProductPurchaseUrl({
    store,
    title,
    url,
    recommendationRank,
  });

  return NextResponse.redirect(destination, 302);
}
