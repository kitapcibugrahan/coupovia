"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fadeInUp, transition } from "@/app/lib/motion";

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

type ChartRow = {
  date: string;
  dateLabel: string;
  [storeName: string]: string | number;
};

type PriceHistoryChartProps = {
  productSlug: string;
};

const STORE_COLORS = ["#7c3aed", "#2563eb", "#059669", "#d97706", "#dc2626", "#0891b2", "#9333ea", "#ca8a04"];

const priceFormatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const chartDateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
const tooltipDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} TL`;
}

function formatChartDate(value: string): string {
  return chartDateFormatter.format(new Date(value));
}

function formatTooltipDate(value: string): string {
  return tooltipDateFormatter.format(new Date(value));
}

function buildChartData(stores: StorePriceHistory[]): { data: ChartRow[]; storeNames: string[] } {
  const storesWithHistory = stores.filter((store) => store.history.length > 0);
  const storeNames = storesWithHistory.map((store) => store.store);
  const rowsByTime = new Map<number, ChartRow>();

  for (const storeEntry of storesWithHistory) {
    for (const point of storeEntry.history) {
      const time = new Date(point.checked_at).getTime();
      const existing = rowsByTime.get(time) ?? {
        date: point.checked_at,
        dateLabel: formatChartDate(point.checked_at),
      };

      existing[storeEntry.store] = point.price;
      rowsByTime.set(time, existing);
    }
  }

  const data = Array.from(rowsByTime.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  return { data, storeNames };
}

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    payload?: ChartRow;
  }>;
};

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0];
  const store = item.name ?? "";
  const price = typeof item.value === "number" ? item.value : Number(item.value);
  const date = typeof item.payload?.date === "string" ? item.payload.date : "";

  if (!store || Number.isNaN(price) || !date) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm shadow-sm">
      <p className="font-medium text-foreground">{store}</p>
      <p className="mt-1 tabular-nums text-foreground">{formatPrice(price)}</p>
      <p className="mt-1 text-muted-foreground">{formatTooltipDate(date)}</p>
    </div>
  );
}

export default function PriceHistoryChart({ productSlug }: PriceHistoryChartProps) {
  const [stores, setStores] = useState<StorePriceHistory[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPriceHistory() {
      try {
        const response = await fetch(`/api/price-history/${encodeURIComponent(productSlug)}`);

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as PriceHistoryResponse;

        if (!cancelled) {
          setStores(data.stores);
        }
      } catch {
        if (!cancelled) {
          setStores([]);
        }
      }
    }

    void loadPriceHistory();

    return () => {
      cancelled = true;
    };
  }, [productSlug]);

  const { data, storeNames } = useMemo(() => buildChartData(stores ?? []), [stores]);
  const hasHistory = storeNames.length > 0 && data.length > 0;

  if (stores === null || !hasHistory) {
    return null;
  }

  return (
    <motion.section
      variants={fadeInUp}
      transition={transition}
      aria-labelledby="price-history-heading"
      className="mt-6 overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm sm:mt-8"
    >
      <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
        <h2 id="price-history-heading" className="text-sm font-medium text-foreground">
          Price History
        </h2>
      </div>

      <div className="px-3 py-4 sm:px-5 sm:py-6">
        <div className="h-64 w-full min-w-0 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="dateLabel"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                minTickGap={24}
                label={{
                  value: "Last 30 days",
                  position: "insideBottom",
                  offset: -4,
                  style: { fill: "var(--muted-foreground)", fontSize: 11 },
                }}
              />
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={(value) => priceFormatter.format(value)}
                label={{
                  value: "Price (TL)",
                  angle: -90,
                  position: "insideLeft",
                  style: { fill: "var(--muted-foreground)", fontSize: 11, textAnchor: "middle" },
                }}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend
                verticalAlign="top"
                align="left"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, paddingBottom: 12, color: "var(--foreground)" }}
              />
              {storeNames.map((storeName, index) => (
                <Line
                  key={storeName}
                  type="monotone"
                  dataKey={storeName}
                  name={storeName}
                  stroke={STORE_COLORS[index % STORE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.section>
  );
}
