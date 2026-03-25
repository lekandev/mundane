import { cn } from "@/lib/utils";

const CONFIG = {
  high:   { label: "High confidence",   color: "var(--conf-high)" },
  medium: { label: "Medium confidence", color: "var(--conf-medium)" },
  low:    { label: "Low confidence",    color: "var(--conf-low)" },
};

export default function ConfidenceBadge({ confidence, className }) {
  const cfg = CONFIG[confidence] ?? { label: confidence, color: "var(--text-dim)" };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border",
        "text-[11px] font-mono uppercase tracking-[0.08em]",
        className
      )}
      style={{
        color: cfg.color,
        background: `color-mix(in srgb, ${cfg.color} 10%, transparent)`,
        borderColor: `color-mix(in srgb, ${cfg.color} 30%, transparent)`,
      }}
    >
      {cfg.label}
    </span>
  );
}
