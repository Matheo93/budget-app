"use client";

import { useState, useCallback } from "react";
import { Download, Check } from "lucide-react";
import type { Expense } from "@/types";
import { exportMonthlyExpenses } from "@/lib/export";

interface ExportButtonProps {
  expenses: Expense[];
  currentDate: Date;
  disabled?: boolean;
}

export function ExportButton({
  expenses,
  currentDate,
  disabled = false,
}: ExportButtonProps) {
  const [exported, setExported] = useState(false);

  const handleExport = useCallback(() => {
    if (expenses.length === 0) return;

    exportMonthlyExpenses(expenses, currentDate);
    setExported(true);

    // Reset after 2 seconds
    setTimeout(() => setExported(false), 2000);
  }, [expenses, currentDate]);

  const isDisabled = disabled || expenses.length === 0;

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isDisabled}
      className={`
        inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium
        transition-all duration-200
        ${
          exported
            ? "bg-accent text-background"
            : isDisabled
              ? "bg-card text-muted cursor-not-allowed"
              : "bg-card hover:bg-card-hover text-foreground"
        }
      `}
      aria-label="Exporter en CSV"
    >
      {exported ? (
        <>
          <Check className="w-4 h-4" />
          <span>Exporté</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          <span>CSV</span>
        </>
      )}
    </button>
  );
}
