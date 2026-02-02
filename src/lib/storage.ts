"use client";

import type { Expense, Budget, MonthlyStats, Category } from "@/types";
import { CATEGORIES } from "@/types";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

const STORAGE_KEYS = {
  EXPENSES: "kash_expenses",
  BUDGET: "kash_budget",
} as const;

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error("Failed to save to localStorage");
  }
}

export function getExpenses(): Expense[] {
  return getFromStorage<Expense[]>(STORAGE_KEYS.EXPENSES, []);
}

export function addExpense(expense: Omit<Expense, "id" | "createdAt">): Expense {
  const expenses = getExpenses();
  const newExpense: Expense = {
    ...expense,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  expenses.push(newExpense);
  setToStorage(STORAGE_KEYS.EXPENSES, expenses);
  return newExpense;
}

export function deleteExpense(id: string): void {
  const expenses = getExpenses();
  const filtered = expenses.filter((e) => e.id !== id);
  setToStorage(STORAGE_KEYS.EXPENSES, filtered);
}

export function getBudget(): Budget {
  return getFromStorage<Budget>(STORAGE_KEYS.BUDGET, {
    monthly: 0,
    updatedAt: new Date().toISOString(),
  });
}

export function setBudget(monthly: number): Budget {
  const budget: Budget = {
    monthly,
    updatedAt: new Date().toISOString(),
  };
  setToStorage(STORAGE_KEYS.BUDGET, budget);
  return budget;
}

export function getMonthlyStats(date: Date = new Date()): MonthlyStats {
  const expenses = getExpenses();
  const budget = getBudget();

  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const monthExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);
    return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
  });

  const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = Math.max(0, budget.monthly - totalSpent);
  const percentUsed = budget.monthly > 0 ? (totalSpent / budget.monthly) * 100 : 0;

  const byCategory = Object.keys(CATEGORIES).reduce(
    (acc, cat) => {
      acc[cat as Category] = monthExpenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      return acc;
    },
    {} as Record<Category, number>
  );

  return {
    totalSpent,
    remaining,
    budget: budget.monthly,
    percentUsed,
    byCategory,
    expenses: monthExpenses.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getCurrentMonthKey(date: Date = new Date()): string {
  return format(date, "yyyy-MM");
}
