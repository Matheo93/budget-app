"use client";

import { useState, useCallback, useMemo } from "react";
import { Plus, Settings, TrendingDown } from "lucide-react";
import {
  BudgetRing,
  BudgetSetup,
  CategoryBreakdown,
  EmptyState,
  ExportButton,
  ExpenseForm,
  ExpenseItem,
  MonthSelector,
  MonthlyTrendChart,
  SpendingChart,
} from "@/components";
import {
  getMonthlyStats,
  addExpense,
  deleteExpense,
  setBudget,
  getBudget,
  formatCurrency,
} from "@/lib/storage";
import type { MonthlyStats, AddExpenseInput } from "@/types";
import { format } from "date-fns";

export default function HomePage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showBudgetSetup, setShowBudgetSetup] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");
  // Counter to trigger stats recalculation when data changes
  const [refreshKey, setRefreshKey] = useState(0);

  // Compute stats from currentDate - derived state using useMemo
  const stats = useMemo<MonthlyStats | null>(() => {
    // refreshKey is used to trigger recalculation
    void refreshKey;
    return getMonthlyStats(currentDate);
  }, [currentDate, refreshKey]);

  const refreshStats = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleAddExpense = useCallback(
    (input: AddExpenseInput) => {
      addExpense({
        ...input,
        date: format(currentDate, "yyyy-MM-dd"),
      });
      refreshStats();
      setShowExpenseForm(false);
    },
    [currentDate, refreshStats]
  );

  const handleDeleteExpense = useCallback(
    (id: string) => {
      deleteExpense(id);
      refreshStats();
    },
    [refreshStats]
  );

  const handleSetBudget = useCallback(
    (monthly: number) => {
      setBudget(monthly);
      refreshStats();
      setShowBudgetSetup(false);
    },
    [refreshStats]
  );

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentBudget = getBudget().monthly;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight">
              Ka<span className="text-accent">$</span>h
            </h1>
            <button
              type="button"
              onClick={() => setShowBudgetSetup(true)}
              className="p-2 rounded-full hover:bg-card transition-colors"
              aria-label="Paramètres budget"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-24">
        {/* Month selector */}
        <div className="py-4">
          <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />
        </div>

        {/* Budget ring */}
        {currentBudget > 0 ? (
          <div className="flex justify-center py-6">
            <BudgetRing
              remaining={stats.remaining}
              budget={stats.budget}
              percentUsed={stats.percentUsed}
            />
          </div>
        ) : (
          <EmptyState
            title="Définissez votre budget"
            description="Configurez un budget mensuel pour suivre vos dépenses"
            action={{
              label: "Définir budget",
              onClick: () => setShowBudgetSetup(true),
            }}
          />
        )}

        {/* Tabs + Export */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex gap-1 p-1 bg-card rounded-xl flex-1">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors
                ${activeTab === "overview" ? "bg-accent text-background" : "hover:bg-card-hover"}
              `}
            >
              Vue d&apos;ensemble
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors
                ${activeTab === "history" ? "bg-accent text-background" : "hover:bg-card-hover"}
              `}
            >
              Historique
            </button>
          </div>
          <ExportButton expenses={stats.expenses} currentDate={currentDate} />
        </div>

        {/* Content */}
        {activeTab === "overview" ? (
          <div className="space-y-6">
            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-muted mb-1">
                  <TrendingDown className="w-4 h-4" />
                  <span>Dépensé</span>
                </div>
                <span className="text-2xl font-bold">
                  {formatCurrency(stats.totalSpent)}
                </span>
              </div>
              <div className="bg-card rounded-xl p-4">
                <div className="text-sm text-muted mb-1">Transactions</div>
                <span className="text-2xl font-bold">
                  {stats.expenses.length}
                </span>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="bg-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Par catégorie</h3>
              <CategoryBreakdown
                byCategory={stats.byCategory}
                total={stats.totalSpent}
              />
            </div>

            {/* Spending chart */}
            <div className="bg-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Évolution ce mois</h3>
              <SpendingChart
                currentDate={currentDate}
                budget={currentBudget}
                totalSpent={stats.totalSpent}
              />
            </div>

            {/* Monthly trend */}
            <div className="bg-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Tendance 6 mois</h3>
              <MonthlyTrendChart budget={currentBudget} />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {stats.expenses.length === 0 ? (
              <EmptyState
                title="Aucune dépense"
                description="Commencez à tracker vos dépenses"
                action={{
                  label: "Ajouter une dépense",
                  onClick: () => setShowExpenseForm(true),
                }}
              />
            ) : (
              stats.expenses.map((expense) => (
                <ExpenseItem
                  key={expense.id}
                  expense={expense}
                  onDelete={handleDeleteExpense}
                />
              ))
            )}
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        type="button"
        onClick={() => setShowExpenseForm(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-accent hover:bg-accent/90
          rounded-full shadow-lg flex items-center justify-center transition-transform
          hover:scale-105 active:scale-95 pulse-ring"
        aria-label="Ajouter une dépense"
      >
        <Plus className="w-6 h-6 text-background" />
      </button>

      {/* Modals */}
      {showExpenseForm && (
        <ExpenseForm
          onSubmit={handleAddExpense}
          onClose={() => setShowExpenseForm(false)}
        />
      )}

      {showBudgetSetup && (
        <BudgetSetup
          currentBudget={currentBudget}
          onSave={handleSetBudget}
          onClose={() => setShowBudgetSetup(false)}
        />
      )}
    </div>
  );
}
