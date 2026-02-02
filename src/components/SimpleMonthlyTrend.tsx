"use client";

import { useMemo } from "react";
import { getMonthlyTrend } from "@/lib/analytics";
import { formatCurrency } from "@/lib/storage";

interface SimpleMonthlyTrendProps {
  budget: number;
}

export function SimpleMonthlyTrend({ budget }: SimpleMonthlyTrendProps) {
  const data = useMemo(() => getMonthlyTrend(6, budget), [budget]);

  const maxValue = Math.max(...data.map((d) => d.total), budget || 0);

  if (data.every((d) => d.total === 0)) {
    return (
      <div className="h-32 flex items-center justify-center text-muted text-sm">
        Pas assez de données
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Bar chart */}
      <div className="h-32 flex items-end gap-2">
        {data.map((item, index) => {
          const height = maxValue > 0 ? (item.total / maxValue) * 100 : 0;
          const isCurrentMonth = index === data.length - 1;
          const isOver = item.total > item.budget && item.budget > 0;

          return (
            <div
              key={item.month}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div
                className={`w-full rounded-t transition-all ${
                  isOver
                    ? "bg-danger"
                    : isCurrentMonth
                      ? "bg-accent"
                      : "bg-border"
                }`}
                style={{ height: `${Math.max(height, 4)}%` }}
                title={`${item.monthLabel}: ${formatCurrency(item.total)}`}
              />
              <span className="text-xs text-muted capitalize">
                {item.monthLabel}
              </span>
            </div>
          );
        })}
      </div>

      {/* Budget reference */}
      {budget > 0 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted">Budget mensuel</span>
          <span className="text-amber-500 font-medium">
            {formatCurrency(budget)}
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-accent" />
          <span>Mois actuel</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-border" />
          <span>Passé</span>
        </div>
      </div>
    </div>
  );
}
