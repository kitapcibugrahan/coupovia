import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

type DbStore = {
  website: string | null;
};

type DbOfferRow = {
  id: string;
  product_url: string | null;
  stores: DbStore | DbStore[] | null;
};

function resolveStore(stores: DbStore | DbStore[] | null): DbStore | null {
  if (!stores) {
    return null;
  }

  return Array.isArray(stores) ? (stores[0] ?? null) : stores;
}

function resolveDestination(offer: DbOfferRow): string | null {
  if (offer.product_url) {
    return offer.product_url;
  }

  const store = resolveStore(offer.stores);
  return store?.website ?? null;
}

type RouteContext = {
  params: Promise<{ offerId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { offerId } = await params;

  const { data, error } = await supabase
    .from("offers")
    .select(
      `
      id,
      product_url,
      stores (
        website
      )
    `,
    )
    .eq("id", offerId)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const offer = data as DbOfferRow;
  const destination = resolveDestination(offer);

  if (!destination) {
    notFound();
  }

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent");
  const referer = requestHeaders.get("referer");

  const { error: clickError } = await supabase.from("offer_clicks").insert({
    offer_id: offer.id,
    user_agent: userAgent,
    referrer: referer,
    ip_address: null,
  });

  if (clickError) {
    console.error("[go/offerId] Failed to record offer click:", clickError);
  }

  return NextResponse.redirect(destination, 302);
}
