"use client";

import type { Expense } from "@/types";
import { CATEGORIES } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export interface ExportOptions {
  expenses: Expense[];
  filename?: string;
  includeHeaders?: boolean;
}

/**
 * Convert expenses to CSV format
 */
export function expensesToCSV(
  expenses: Expense[],
  includeHeaders = true
): string {
  const headers = ["Date", "Catégorie", "Montant (€)", "Note", "Créé le"];

  const rows = expenses.map((expense) => {
    const category = CATEGORIES[expense.category];
    return [
      format(new Date(expense.date), "dd/MM/yyyy"),
      category.label,
      expense.amount.toFixed(2).replace(".", ","),
      expense.note ? `"${expense.note.replace(/"/g, '""')}"` : "",
      format(new Date(expense.createdAt), "dd/MM/yyyy HH:mm"),
    ].join(";");
  });

  if (includeHeaders) {
    return [headers.join(";"), ...rows].join("\n");
  }

  return rows.join("\n");
}

/**
 * Generate a filename for export
 */
export function generateExportFilename(
  startDate?: Date,
  endDate?: Date
): string {
  const now = new Date();

  if (startDate && endDate) {
    const start = format(startDate, "yyyy-MM");
    const end = format(endDate, "yyyy-MM");
    if (start === end) {
      return `kash-export-${start}.csv`;
    }
    return `kash-export-${start}-to-${end}.csv`;
  }

  return `kash-export-${format(now, "yyyy-MM-dd")}.csv`;
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string): void {
  // Add BOM for Excel compatibility with UTF-8
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + content], { type: "text/csv;charset=utf-8" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Export expenses to CSV and trigger download
 */
export function exportExpenses({
  expenses,
  filename,
  includeHeaders = true,
}: ExportOptions): void {
  if (expenses.length === 0) {
    console.warn("No expenses to export");
    return;
  }

  const csv = expensesToCSV(expenses, includeHeaders);
  const exportFilename = filename ?? generateExportFilename();

  downloadCSV(csv, exportFilename);
}

/**
 * Export expenses for a specific month
 */
export function exportMonthlyExpenses(
  expenses: Expense[],
  date: Date
): void {
  const monthName = format(date, "MMMM-yyyy", { locale: fr });
  const filename = `kash-${monthName}.csv`;

  exportExpenses({
    expenses,
    filename,
    includeHeaders: true,
  });
}
