import { cn } from "@/lib/utils";

interface StepProgressProps {
  steps: string[];
  current: number; // 0-indexed
}

/**
 * Guided akış ilerleme göstergesi — "8" enerjisini yansıtan nokta motifi.
 * Aktif adım altın dolgu; tamamlananlar altın kenar; gelecekler soluk.
 */
export function StepProgress({ steps, current }: StepProgressProps) {
  return (
    <nav aria-label="Tasarım adımları" className="flex items-center gap-2">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex items-center gap-2">
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-pill text-sm font-medium transition-colors",
                active && "bg-primary text-on-primary",
                done && "border border-primary text-primary",
                !active && !done && "border border-border text-muted",
              )}
              title={label}
            >
              {i + 1}
            </span>
            {i < steps.length - 1 && (
              <span
                className={cn(
                  "h-px w-6",
                  i < current ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}
