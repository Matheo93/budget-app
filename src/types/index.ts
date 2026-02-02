import { z } from "zod";

export const CategorySchema = z.enum([
  "essentials",
  "food",
  "transport",
  "leisure",
  "other",
]);

export type Category = z.infer<typeof CategorySchema>;

export const CATEGORIES: Record<
  Category,
  { label: string; emoji: string; color: string }
> = {
  essentials: { label: "Essentiels", emoji: "🏠", color: "#3b82f6" },
  food: { label: "Alimentation", emoji: "🍽️", color: "#f97316" },
  transport: { label: "Transport", emoji: "🚗", color: "#8b5cf6" },
  leisure: { label: "Loisirs", emoji: "🎮", color: "#ec4899" },
  other: { label: "Autre", emoji: "📦", color: "#6b7280" },
};

export const ExpenseSchema = z.object({
  id: z.string(),
  amount: z.number().positive(),
  category: CategorySchema,
  note: z.string().max(100).optional(),
  date: z.string(),
  createdAt: z.string(),
});

export type Expense = z.infer<typeof ExpenseSchema>;

export const BudgetSchema = z.object({
  monthly: z.number().nonnegative(),
  updatedAt: z.string(),
});

export type Budget = z.infer<typeof BudgetSchema>;

export const AddExpenseSchema = z.object({
  amount: z.number().positive("Le montant doit être positif"),
  category: CategorySchema,
  note: z.string().max(100).optional(),
});

export type AddExpenseInput = z.infer<typeof AddExpenseSchema>;

export const SetBudgetSchema = z.object({
  monthly: z.number().nonnegative("Le budget doit être positif ou nul"),
});

export type SetBudgetInput = z.infer<typeof SetBudgetSchema>;

export interface MonthlyStats {
  totalSpent: number;
  remaining: number;
  budget: number;
  percentUsed: number;
  byCategory: Record<Category, number>;
  expenses: Expense[];
}
