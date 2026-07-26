"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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
  price: number;
};

type OfferPriceHistoryChartProps = {
  productId: string;
  store: string;
  storeLabel: string;
};

const priceFormatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const chartDateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
const tooltipDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function formatPrice(value: number): string {
  return `₺${priceFormatter.format(value)}`;
}

function formatChartDate(value: string): string {
  return chartDateFormatter.format(new Date(value));
}

function formatTooltipDate(value: string): string {
  return tooltipDateFormatter.format(new Date(value));
}

function buildChartData(history: PriceHistoryPoint[]): ChartRow[] {
  return history
    .map((point) => ({
      date: point.checked_at,
      dateLabel: formatChartDate(point.checked_at),
      price: point.price,
    }))
    .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());
}

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{
    value?: number | string;
    payload?: ChartRow;
  }>;
};

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const price = typeof payload[0].value === "number" ? payload[0].value : Number(payload[0].value);
  const date = typeof payload[0].payload?.date === "string" ? payload[0].payload.date : "";

  if (Number.isNaN(price) || !date) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm shadow-sm">
      <p className="font-medium tabular-nums text-foreground">{formatPrice(price)}</p>
      <p className="mt-1 text-muted-foreground">{formatTooltipDate(date)}</p>
    </div>
  );
}

export function OfferPriceHistoryChart({ productId, store, storeLabel }: OfferPriceHistoryChartProps) {
  const [history, setHistory] = useState<PriceHistoryPoint[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPriceHistory() {
      try {
        const response = await fetch(
          `/api/price-history/${encodeURIComponent(productId)}?store=${encodeURIComponent(store)}`,
        );

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as PriceHistoryResponse;
        const points = data.stores[0]?.history ?? [];

        if (!cancelled) {
          setHistory(points);
        }
      } catch {
        if (!cancelled) {
          setHistory([]);
        }
      }
    }

    void loadPriceHistory();

    return () => {
      cancelled = true;
    };
  }, [productId, store]);

  const chartData = useMemo(() => buildChartData(history ?? []), [history]);
  const hasHistory = chartData.length > 1;

  if (history === null || !hasHistory) {
    return null;
  }

  return (
    <div className="mt-4 rounded-2xl border border-border/60 bg-surface-muted/40 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-foreground">30-day price trend</p>
        <p className="text-xs text-muted-foreground">{storeLabel}</p>
      </div>
      <div className="h-36 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              minTickGap={20}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value) => priceFormatter.format(value)}
            />
            <Tooltip content={<ChartTooltip />} />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#7c3aed"
              strokeWidth={2}
              dot={{ r: 2, strokeWidth: 0 }}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
