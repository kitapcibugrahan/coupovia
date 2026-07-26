import { NextResponse } from "next/server";
import { scrapeOffer } from "@/lib/services/scrapeService";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ store: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 404 });
  }

  const { store } = await params;

  const requestUrl = new URL(request.url);
  const url = requestUrl.searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  try {
    const result = await scrapeOffer(store, url);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Store not found") {
      return NextResponse.json({ error: "Store not found." }, { status: 404 });
    }

    return NextResponse.json({ error: "Scrape failed." }, { status: 500 });
  }
}
