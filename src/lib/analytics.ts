"use client";

import type { Category } from "@/types";
import { CATEGORIES } from "@/types";
import { getExpenses } from "./storage";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
  eachDayOfInterval,
  isWithinInterval,
  isSameDay,
} from "date-fns";
import { fr } from "date-fns/locale";

export interface DailyData {
  date: string;
  day: string;
  amount: number;
  cumulative: number;
}

export interface MonthlyTrend {
  month: string;
  monthLabel: string;
  total: number;
  budget: number;
}

export interface CategoryTrend {
  category: Category;
  label: string;
  color: string;
  data: { month: string; amount: number }[];
}

/**
 * Get daily spending data for a month
 */
export function getDailySpending(date: Date = new Date()): DailyData[] {
  const expenses = getExpenses();
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const today = new Date();

  // Get all days up to today or end of month
  const endDate = monthEnd > today ? today : monthEnd;
  const days = eachDayOfInterval({ start: monthStart, end: endDate });

  let cumulative = 0;

  return days.map((day) => {
    const dayExpenses = expenses.filter((e) => {
      const expenseDate = new Date(e.date);
      return isSameDay(expenseDate, day);
    });

    const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    cumulative += dayTotal;

    return {
      date: format(day, "yyyy-MM-dd"),
      day: format(day, "d", { locale: fr }),
      amount: Math.round(dayTotal * 100) / 100,
      cumulative: Math.round(cumulative * 100) / 100,
    };
  });
}

/**
 * Get spending trend over last N months
 */
export function getMonthlyTrend(
  months: number = 6,
  currentBudget: number = 0
): MonthlyTrend[] {
  const expenses = getExpenses();
  const result: MonthlyTrend[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);

    const monthExpenses = expenses.filter((e) => {
      const expenseDate = new Date(e.date);
      return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
    });

    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

    result.push({
      month: format(date, "yyyy-MM"),
      monthLabel: format(date, "MMM", { locale: fr }),
      total: Math.round(total * 100) / 100,
      budget: currentBudget,
    });
  }

  return result;
}

/**
 * Get spending by category over time
 */
export function getCategoryTrends(months: number = 6): CategoryTrend[] {
  const expenses = getExpenses();

  return (Object.keys(CATEGORIES) as Category[]).map((category) => {
    const { label, color } = CATEGORIES[category];
    const data: { month: string; amount: number }[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);

      const monthExpenses = expenses.filter((e) => {
        if (e.category !== category) return false;
        const expenseDate = new Date(e.date);
        return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
      });

      const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

      data.push({
        month: format(date, "MMM", { locale: fr }),
        amount: Math.round(total * 100) / 100,
      });
    }

    return {
      category,
      label,
      color,
      data,
    };
  });
}

/**
 * Calculate average daily spending for a month
 */
export function getAverageDailySpending(date: Date = new Date()): number {
  const dailyData = getDailySpending(date);
  if (dailyData.length === 0) return 0;

  const total = dailyData.reduce((sum, d) => sum + d.amount, 0);
  return Math.round((total / dailyData.length) * 100) / 100;
}

/**
 * Project end-of-month spending based on current pace
 */
export function getProjectedSpending(
  date: Date = new Date(),
  currentTotal: number
): number {
  const today = new Date();
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const daysElapsed = Math.max(
    1,
    Math.ceil((today.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24))
  );
  const totalDays = Math.ceil(
    (monthEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  const dailyAverage = currentTotal / daysElapsed;
  return Math.round(dailyAverage * totalDays * 100) / 100;
}
