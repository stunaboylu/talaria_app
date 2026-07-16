"use client";

import { cn } from "@/lib/utils";
import type { Option } from "@/lib/catalog";

interface OptionCardProps {
  option: Option;
  selected: boolean;
  onSelect: () => void;
}

/**
 * Tek seçenek kartı. radio semantiği (radiogroup içinde), klavye ile seçilebilir.
 * Seçili durumda altın kenar + glow ("vitrin" hissi).
 */
export function OptionCard({ option, selected, onSelect }: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-card border p-4 text-center transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected
          ? "border-primary bg-surface-2 shadow-glow"
          : "border-border bg-surface hover:border-primary/60 hover:shadow-ring",
      )}
    >
      <span className="text-3xl" aria-hidden>
        {option.emoji}
      </span>
      <span
        className={cn(
          "font-display text-lg",
          selected ? "text-primary" : "text-text",
        )}
      >
        {option.label}
      </span>
    </button>
  );
}
