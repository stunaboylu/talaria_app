"use client";

import { OptionCard } from "./OptionCard";
import type { Option } from "@/lib/catalog";

interface OptionCardGridProps {
  ariaLabel: string;
  options: Option[];
  value: string | null;
  onChange: (id: string) => void;
}

/**
 * Seçenek ızgarası — radiogroup. Ok tuşlarıyla gezinme klavye kullanıcıları için.
 */
export function OptionCardGrid({ ariaLabel, options, value, onChange }: OptionCardGridProps) {
  function handleKeyDown(e: React.KeyboardEvent) {
    const idx = options.findIndex((o) => o.id === value);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = options[(Math.max(idx, 0) + 1) % options.length];
      onChange(next.id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = options[(idx - 1 + options.length) % options.length];
      onChange(prev.id);
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {options.map((option) => (
        <OptionCard
          key={option.id}
          option={option}
          selected={value === option.id}
          onSelect={() => onChange(option.id)}
        />
      ))}
    </div>
  );
}
