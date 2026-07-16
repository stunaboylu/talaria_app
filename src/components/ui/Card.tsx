import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

/** Derin Kozmos yüzey + altın hairline; hover'da yumuşak glow ("vitrin" hissi). */
export function Card({ elevated = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card bg-surface border border-border p-4",
        "transition-shadow",
        elevated ? "shadow-ring hover:shadow-glow" : "hover:shadow-ring",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
