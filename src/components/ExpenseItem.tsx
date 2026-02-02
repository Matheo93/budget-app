"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Expense } from "@/types";
import { CATEGORIES } from "@/types";
import { formatCurrency } from "@/lib/storage";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

export function ExpenseItem({ expense, onDelete }: ExpenseItemProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { emoji, label, color } = CATEGORIES[expense.category];

  const handleDelete = () => {
    if (showConfirm) {
      onDelete(expense.id);
    } else {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
    }
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-card hover:bg-card-hover transition-colors group">
      {/* Category icon */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
        style={{ backgroundColor: `${color}20` }}
      >
        {emoji}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{label}</span>
          {expense.note && (
            <span className="text-sm text-muted truncate">
              · {expense.note}
            </span>
          )}
        </div>
        <span className="text-xs text-muted">
          {format(new Date(expense.createdAt), "d MMM, HH:mm", { locale: fr })}
        </span>
      </div>

      {/* Amount */}
      <span className="font-semibold text-danger whitespace-nowrap">
        -{formatCurrency(expense.amount)}
      </span>

      {/* Delete button */}
      <button
        type="button"
        onClick={handleDelete}
        className={`p-2 rounded-full transition-all
          ${
            showConfirm
              ? "bg-danger text-white"
              : "opacity-0 group-hover:opacity-100 hover:bg-danger/20 text-danger"
          }
        `}
        aria-label={showConfirm ? "Confirmer suppression" : "Supprimer"}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
