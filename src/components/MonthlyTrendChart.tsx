"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { getMonthlyTrend } from "@/lib/analytics";
import { formatCurrency } from "@/lib/storage";

interface MonthlyTrendChartProps {
  budget: number;
}

export function MonthlyTrendChart({ budget }: MonthlyTrendChartProps) {
  const data = useMemo(() => getMonthlyTrend(6, budget), [budget]);

  const maxValue = Math.max(...data.map((d) => d.total), budget);

  if (data.every((d) => d.total === 0)) {
    return (
      <div className="h-40 flex items-center justify-center text-muted text-sm">
        Pas assez de données
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
          >
            <XAxis
              dataKey="monthLabel"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b949e", fontSize: 11 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b949e", fontSize: 11 }}
              tickFormatter={(value) => `${value}€`}
              width={45}
              domain={[0, maxValue * 1.1]}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const data = payload[0].payload;
                const isOver = data.total > data.budget && data.budget > 0;
                return (
                  <div className="bg-card border border-border rounded-lg p-2 shadow-lg">
                    <p className="text-xs text-muted capitalize">
                      {data.monthLabel}
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        isOver ? "text-danger" : "text-foreground"
                      }`}
                    >
                      {formatCurrency(data.total)}
                    </p>
                    {data.budget > 0 && (
                      <p className="text-xs text-muted">
                        Budget: {formatCurrency(data.budget)}
                      </p>
                    )}
                  </div>
                );
              }}
            />

            {/* Budget reference line */}
            {budget > 0 && (
              <ReferenceLine
                y={budget}
                stroke="#f59e0b"
                strokeDasharray="5 5"
                strokeWidth={1}
              />
            )}

            <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {data.map((entry, index) => {
                const isOver = entry.total > entry.budget && entry.budget > 0;
                const isCurrentMonth = index === data.length - 1;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      isOver
                        ? "#ef4444"
                        : isCurrentMonth
                          ? "#22c55e"
                          : "#30363d"
                    }
                    opacity={isCurrentMonth ? 1 : 0.7}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-accent" />
          <span>Mois actuel</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-border" />
          <span>Mois précédents</span>
        </div>
        {budget > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded bg-amber-500" />
            <span>Budget</span>
          </div>
        )}
      </div>
    </div>
  );
}
