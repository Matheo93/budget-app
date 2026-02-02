"use client";

import type { Category } from "@/types";
import { CATEGORIES } from "@/types";

interface CategoryPillProps {
  category: Category;
  selected?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}

export function CategoryPill({
  category,
  selected = false,
  onClick,
  size = "md",
}: CategoryPillProps) {
  const { label, emoji, color } = CATEGORIES[category];

  const sizeClasses = size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center gap-1.5 rounded-full font-medium
        transition-all duration-150
        ${sizeClasses}
        ${
          selected
            ? "ring-2 ring-offset-2 ring-offset-background"
            : "hover:scale-105 active:scale-95"
        }
      `}
      style={{
        backgroundColor: selected ? color : `${color}20`,
        color: selected ? "#fff" : color,
        // @ts-expect-error CSS custom property for ring color
        "--tw-ring-color": selected ? color : undefined,
      }}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  );
}
