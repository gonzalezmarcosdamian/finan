"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { ChartPoint } from "@/lib/data/holdings";

interface Props {
  data: ChartPoint[];
  currency: "ARS" | "USD";
}

const COLORS = { ARS: "#3b82f6", USD: "#10b981" };

export function PortfolioChart({ data, currency }: Props) {
  if (data.length < 2) {
    return (
      <p className="py-6 text-center text-xs text-muted-foreground">
        Necesitás al menos 2 registros para ver el gráfico.
      </p>
    );
  }

  const color = COLORS[currency];

  const formatted = data.map((d) => ({
    total: d.total,
    date: new Date(d.date + "T00:00:00").toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "short",
    }),
  }));

  return (
    <ResponsiveContainer width="100%" height={130}>
      <AreaChart
        data={formatted}
        margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id={`grad-${currency}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis hide />
        <Tooltip
          formatter={(value: number) =>
            currency === "ARS"
              ? `$ ${value.toLocaleString("es-AR", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}`
              : `U$S ${value.toLocaleString("es-AR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
          }
          contentStyle={{
            fontSize: 12,
            borderRadius: 6,
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--background))",
            color: "hsl(var(--foreground))",
          }}
          itemStyle={{ color }}
          labelStyle={{ color: "hsl(var(--muted-foreground))" }}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${currency})`}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
