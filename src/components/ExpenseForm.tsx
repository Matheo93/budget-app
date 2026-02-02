"use client";

import { useState, useCallback } from "react";
import { Plus, X } from "lucide-react";
import type { Category, AddExpenseInput } from "@/types";
import { CATEGORIES, AddExpenseSchema } from "@/types";
import { CategoryPill } from "./CategoryPill";

interface ExpenseFormProps {
  onSubmit: (expense: AddExpenseInput) => void;
  onClose: () => void;
}

export function ExpenseForm({ onSubmit, onClose }: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("food");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      const parsed = AddExpenseSchema.safeParse({
        amount: parseFloat(amount),
        category,
        note: note.trim() || undefined,
      });

      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Entrée invalide");
        return;
      }

      onSubmit(parsed.data);
      setAmount("");
      setNote("");
    },
    [amount, category, note, onSubmit]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-t-3xl bg-card p-6 pb-8 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Nouvelle dépense</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-card-hover transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount input */}
          <div>
            <label htmlFor="amount" className="sr-only">
              Montant
            </label>
            <div className="relative">
              <input
                id="amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full bg-transparent text-5xl font-bold text-center
                  placeholder:text-muted focus:outline-none"
                autoFocus
              />
              <span className="absolute right-0 top-1/2 -translate-y-1/2 text-2xl text-muted">
                €
              </span>
            </div>
          </div>

          {/* Category selection */}
          <div className="flex flex-wrap gap-2 justify-center">
            {(Object.keys(CATEGORIES) as Category[]).map((cat) => (
              <CategoryPill
                key={cat}
                category={cat}
                selected={category === cat}
                onClick={() => setCategory(cat)}
              />
            ))}
          </div>

          {/* Note input */}
          <div>
            <label htmlFor="note" className="sr-only">
              Note (optionnel)
            </label>
            <input
              id="note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (optionnel)"
              maxLength={100}
              className="w-full bg-card-hover rounded-xl px-4 py-3 text-sm
                placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {/* Error display */}
          {error && (
            <p className="text-danger text-sm text-center">{error}</p>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full flex items-center justify-center gap-2 bg-accent
              hover:bg-accent/90 disabled:bg-muted disabled:cursor-not-allowed
              text-background font-semibold py-4 rounded-2xl transition-colors"
          >
            <Plus className="w-5 h-5" />
            Ajouter
          </button>
        </form>
      </div>
    </div>
  );
}
