"use client";

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { getDailySpending, getProjectedSpending } from "@/lib/analytics";
import { formatCurrency } from "@/lib/storage";

interface SpendingChartProps {
  currentDate: Date;
  budget: number;
  totalSpent: number;
}

export function SpendingChart({
  currentDate,
  budget,
  totalSpent,
}: SpendingChartProps) {
  const data = useMemo(() => getDailySpending(currentDate), [currentDate]);
  const projected = useMemo(
    () => getProjectedSpending(currentDate, totalSpent),
    [currentDate, totalSpent]
  );

  const isOverBudget = totalSpent > budget;
  const willExceedBudget = projected > budget && budget > 0;

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-muted text-sm">
        Pas de données pour ce mois
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Projection indicator */}
      {budget > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Projection fin de mois</span>
          <span
            className={`font-medium ${
              willExceedBudget ? "text-danger" : "text-accent"
            }`}
          >
            {formatCurrency(projected)}
          </span>
        </div>
      )}

      {/* Chart */}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={isOverBudget ? "#ef4444" : "#22c55e"}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={isOverBudget ? "#ef4444" : "#22c55e"}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b949e", fontSize: 11 }}
              interval="preserveStartEnd"
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b949e", fontSize: 11 }}
              tickFormatter={(value) => `${value}€`}
              width={45}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const data = payload[0].payload;
                return (
                  <div className="bg-card border border-border rounded-lg p-2 shadow-lg">
                    <p className="text-xs text-muted">Jour {data.day}</p>
                    <p className="text-sm font-medium">
                      {formatCurrency(data.cumulative)}
                    </p>
                    {data.amount > 0 && (
                      <p className="text-xs text-muted">
                        +{formatCurrency(data.amount)} ce jour
                      </p>
                    )}
                  </div>
                );
              }}
            />

            {/* Budget line */}
            {budget > 0 && (
              <ReferenceLine
                y={budget}
                stroke="#f59e0b"
                strokeDasharray="5 5"
                strokeWidth={1}
              />
            )}

            <Area
              type="monotone"
              dataKey="cumulative"
              stroke={isOverBudget ? "#ef4444" : "#22c55e"}
              strokeWidth={2}
              fill="url(#colorCumulative)"
              dot={false}
              activeDot={{
                r: 4,
                fill: isOverBudget ? "#ef4444" : "#22c55e",
                stroke: "#0d1117",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-3 h-0.5 rounded ${
              isOverBudget ? "bg-danger" : "bg-accent"
            }`}
          />
          <span>Cumulé</span>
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
