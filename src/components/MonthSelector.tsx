"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths, isSameMonth } from "date-fns";
import { fr } from "date-fns/locale";

interface MonthSelectorProps {
  currentDate: Date;
  onChange: (date: Date) => void;
}

export function MonthSelector({ currentDate, onChange }: MonthSelectorProps) {
  const isCurrentMonth = isSameMonth(currentDate, new Date());

  const handlePrev = () => {
    onChange(subMonths(currentDate, 1));
  };

  const handleNext = () => {
    if (!isCurrentMonth) {
      onChange(addMonths(currentDate, 1));
    }
  };

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={handlePrev}
        className="p-2 rounded-full hover:bg-card transition-colors"
        aria-label="Mois précédent"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <span className="text-lg font-medium min-w-[140px] text-center capitalize">
        {format(currentDate, "MMMM yyyy", { locale: fr })}
      </span>

      <button
        type="button"
        onClick={handleNext}
        disabled={isCurrentMonth}
        className="p-2 rounded-full hover:bg-card transition-colors
          disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Mois suivant"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
