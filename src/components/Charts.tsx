"use client";

import dynamic from "next/dynamic";

// Dynamic imports for recharts components to avoid SSR issues
export const SpendingChart = dynamic(
  () => import("./SpendingChart").then((mod) => mod.SpendingChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-48 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    ),
  }
);

export const MonthlyTrendChart = dynamic(
  () => import("./MonthlyTrendChart").then((mod) => mod.MonthlyTrendChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-40 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    ),
  }
);
