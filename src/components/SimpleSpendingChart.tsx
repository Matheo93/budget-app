"use client";

import { useMemo } from "react";
import { getDailySpending, getProjectedSpending } from "@/lib/analytics";
import { formatCurrency } from "@/lib/storage";

interface SimpleSpendingChartProps {
  currentDate: Date;
  budget: number;
  totalSpent: number;
}

export function SimpleSpendingChart({
  currentDate,
  budget,
  totalSpent,
}: SimpleSpendingChartProps) {
  const data = useMemo(() => getDailySpending(currentDate), [currentDate]);
  const projected = useMemo(
    () => getProjectedSpending(currentDate, totalSpent),
    [currentDate, totalSpent]
  );

  const isOverBudget = totalSpent > budget;
  const willExceedBudget = projected > budget && budget > 0;

  if (data.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center text-muted text-sm">
        Pas de données pour ce mois
      </div>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.cumulative), budget || 0);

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

      {/* Simple bar chart */}
      <div className="h-32 flex items-end gap-0.5">
        {data.map((item, index) => {
          const height = maxValue > 0 ? (item.cumulative / maxValue) * 100 : 0;
          const isToday = index === data.length - 1;

          return (
            <div
              key={item.date}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div
                className={`w-full rounded-t transition-all ${
                  isOverBudget ? "bg-danger" : isToday ? "bg-accent" : "bg-accent/50"
                }`}
                style={{ height: `${Math.max(height, 2)}%` }}
                title={`${item.day}: ${formatCurrency(item.cumulative)}`}
              />
            </div>
          );
        })}
      </div>

      {/* Budget line indicator */}
      {budget > 0 && (
        <div className="relative h-1">
          <div
            className="absolute left-0 right-0 border-t-2 border-dashed border-amber-500"
            style={{
              bottom: `${(budget / maxValue) * 100}%`,
            }}
          />
        </div>
      )}

      {/* X-axis labels */}
      <div className="flex justify-between text-xs text-muted">
        <span>1</span>
        <span>{Math.ceil(data.length / 2)}</span>
        <span>{data.length}</span>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-3 h-3 rounded ${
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
