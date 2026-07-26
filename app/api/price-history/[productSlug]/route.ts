import { NextResponse } from "next/server";
import { getProductPriceHistory } from "@/lib/services/priceHistoryService";
import { supabase } from "@/lib/supabase";

type DbStore = {
  name: string;
};

type DbOfferRow = {
  id: string;
  price: number | string;
  stores: DbStore | DbStore[] | null;
};

type DbPriceHistoryRow = {
  offer_id: string;
  checked_at: string;
  price: number | string;
};

type PriceHistoryPoint = {
  checked_at: string;
  price: number;
};

type StorePriceHistory = {
  store: string;
  offerId: string;
  history: PriceHistoryPoint[];
};

type PriceHistoryResponse = {
  stores: StorePriceHistory[];
};

type RouteContext = {
  params: Promise<{ productSlug: string }>;
};

function resolveStore(stores: DbStore | DbStore[] | null): DbStore | null {
  if (!stores) {
    return null;
  }

  return Array.isArray(stores) ? (stores[0] ?? null) : stores;
}

function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function getSinceDate(): string {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 30);
  since.setUTCHours(0, 0, 0, 0);
  return since.toISOString();
}

async function loadCatalogPriceHistory(productSlug: string): Promise<PriceHistoryResponse | null> {
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("slug", productSlug)
    .maybeSingle();

  if (productError) {
    console.error("[api/price-history] Failed to load product:", productError);
    throw new Error("Failed to load product.");
  }

  if (!product) {
    return null;
  }

  const { data: offersData, error: offersError } = await supabase
    .from("offers")
    .select(
      `
      id,
      price,
      stores (
        name
      )
    `,
    )
    .eq("product_id", product.id)
    .order("price", { ascending: true });

  if (offersError) {
    console.error("[api/price-history] Failed to load offers:", offersError);
    throw new Error("Failed to load offers.");
  }

  const offers = (offersData ?? []) as DbOfferRow[];
  const offerIds = offers.map((offer) => offer.id);
  const historyByOfferId = new Map<string, PriceHistoryPoint[]>();

  if (offerIds.length > 0) {
    const { data: historyData, error: historyError } = await supabase
      .from("price_history")
      .select("offer_id, checked_at, price")
      .in("offer_id", offerIds)
      .gte("checked_at", getSinceDate())
      .order("checked_at", { ascending: true });

    if (historyError) {
      console.error("[api/price-history] Failed to load price history:", historyError);
      throw new Error("Failed to load price history.");
    }

    for (const row of (historyData ?? []) as DbPriceHistoryRow[]) {
      const points = historyByOfferId.get(row.offer_id) ?? [];
      points.push({
        checked_at: row.checked_at,
        price: toNumber(row.price),
      });
      historyByOfferId.set(row.offer_id, points);
    }
  }

  const stores: StorePriceHistory[] = [];

  for (const offer of offers) {
    const store = resolveStore(offer.stores);
    if (!store) {
      continue;
    }

    stores.push({
      store: store.name,
      offerId: offer.id,
      history: historyByOfferId.get(offer.id) ?? [],
    });
  }

  stores.sort((a, b) => {
    const offerA = offers.find((offer) => offer.id === a.offerId);
    const offerB = offers.find((offer) => offer.id === b.offerId);

    if (!offerA || !offerB) {
      return 0;
    }

    return toNumber(offerA.price) - toNumber(offerB.price);
  });

  return { stores };
}

async function loadSnapshotPriceHistory(
  productId: string,
  store?: string | null,
): Promise<PriceHistoryResponse> {
  const history = await getProductPriceHistory(productId, store ?? undefined);

  if (history.length === 0) {
    return { stores: [] };
  }

  if (store) {
    return {
      stores: [
        {
          store,
          offerId: productId,
          history,
        },
      ],
    };
  }

  return {
    stores: [
      {
        store: "Product",
        offerId: productId,
        history,
      },
    ],
  };
}

export async function GET(request: Request, { params }: RouteContext) {
  const { productSlug } = await params;
  const { searchParams } = new URL(request.url);
  const store = searchParams.get("store");

  try {
    const catalogHistory = await loadCatalogPriceHistory(productSlug);

    if (catalogHistory) {
      return NextResponse.json(catalogHistory satisfies PriceHistoryResponse);
    }

    const snapshotHistory = await loadSnapshotPriceHistory(productSlug, store);
    return NextResponse.json(snapshotHistory satisfies PriceHistoryResponse);
  } catch (error) {
    console.error("[api/price-history]", error);
    return NextResponse.json({ error: "Failed to load price history." }, { status: 500 });
  }
}
