"use client";

import { formatCurrency } from "@/lib/storage";

interface BudgetRingProps {
  remaining: number;
  budget: number;
  percentUsed: number;
}

export function BudgetRing({ remaining, budget, percentUsed }: BudgetRingProps) {
  const isOverBudget = percentUsed > 100;
  const isSafe = percentUsed < 80;
  const displayPercent = Math.min(percentUsed, 100);

  const radius = 90;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayPercent / 100) * circumference;

  const ringColor = isOverBudget
    ? "#ef4444"
    : isSafe
      ? "#22c55e"
      : "#f59e0b";

  const glowClass = isOverBudget ? "danger-glow" : isSafe ? "safe-glow" : "";

  return (
    <div className={`relative flex items-center justify-center ${glowClass} rounded-full`}>
      <svg
        width="220"
        height="220"
        viewBox="0 0 220 220"
        className="transform -rotate-90"
      >
        {/* Background ring */}
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm text-muted uppercase tracking-wider mb-1">
          {isOverBudget ? "Dépassé" : "Reste"}
        </span>
        <span
          className="text-4xl font-bold tracking-tight"
          style={{ color: ringColor }}
        >
          {formatCurrency(isOverBudget ? remaining - budget : remaining)}
        </span>
        {budget > 0 && (
          <span className="text-sm text-muted mt-1">
            sur {formatCurrency(budget)}
          </span>
        )}
      </div>
    </div>
  );
}
