"use client";

import type { Category } from "@/types";
import { CATEGORIES } from "@/types";
import { formatCurrency } from "@/lib/storage";

interface CategoryBreakdownProps {
  byCategory: Record<Category, number>;
  total: number;
}

export function CategoryBreakdown({ byCategory, total }: CategoryBreakdownProps) {
  const sortedCategories = (Object.entries(byCategory) as [Category, number][])
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1]);

  if (sortedCategories.length === 0) {
    return (
      <div className="text-center text-muted py-8">
        Aucune dépense ce mois-ci
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedCategories.map(([cat, amount]) => {
        const { emoji, label, color } = CATEGORIES[cat];
        const percent = total > 0 ? (amount / total) * 100 : 0;

        return (
          <div key={cat} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span>{emoji}</span>
                <span>{label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted">{percent.toFixed(0)}%</span>
                <span className="font-medium">{formatCurrency(amount)}</span>
              </div>
            </div>
            <div className="h-2 bg-card-hover rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${percent}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
