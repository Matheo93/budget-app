"use client";

import { useState, useCallback } from "react";
import { Check, X } from "lucide-react";
import { SetBudgetSchema } from "@/types";

interface BudgetSetupProps {
  currentBudget: number;
  onSave: (budget: number) => void;
  onClose: () => void;
}

export function BudgetSetup({ currentBudget, onSave, onClose }: BudgetSetupProps) {
  const [budget, setBudget] = useState(currentBudget.toString());
  const [error, setError] = useState<string | null>(null);

  const handleSave = useCallback(() => {
    setError(null);
    const parsed = SetBudgetSchema.safeParse({
      monthly: parseFloat(budget) || 0,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Montant invalide");
      return;
    }

    onSave(parsed.data.monthly);
  }, [budget, onSave]);

  const presets = [500, 1000, 1500, 2000, 2500, 3000];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-card p-6 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Budget mensuel</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-card-hover transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Budget input */}
          <div className="relative">
            <input
              type="number"
              inputMode="decimal"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent text-4xl font-bold text-center
                placeholder:text-muted focus:outline-none"
              autoFocus
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-muted">
              € / mois
            </span>
          </div>

          {/* Presets */}
          <div className="grid grid-cols-3 gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBudget(preset.toString())}
                className={`py-2 px-3 rounded-xl text-sm font-medium transition-colors
                  ${
                    parseFloat(budget) === preset
                      ? "bg-accent text-background"
                      : "bg-card-hover hover:bg-border"
                  }
                `}
              >
                {preset}€
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <p className="text-danger text-sm text-center">{error}</p>
          )}

          {/* Save button */}
          <button
            type="button"
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 bg-accent
              hover:bg-accent/90 text-background font-semibold py-4 rounded-2xl transition-colors"
          >
            <Check className="w-5 h-5" />
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
