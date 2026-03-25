import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  queued:      { label: "Queued",      color: "var(--status-queued)" },
  analyzing:   { label: "Analyzing",   color: "var(--status-analyzing)" },
  in_progress: { label: "In Progress", color: "var(--status-progress)" },
  pr_open:     { label: "PR Open",     color: "var(--status-pr)" },
  merged:      { label: "Merged",      color: "var(--status-merged)" },
  rejected:    { label: "Rejected",    color: "var(--status-rejected)" },
  skipped:     { label: "Skipped",     color: "var(--status-queued)" },
  // Kin
  connected:   { label: "Connected",   color: "var(--conf-high)" },
  disconnected:{ label: "Disconnected",color: "var(--conf-low)" },
};

export default function StatusBadge({ status, className }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, color: "var(--text-dim)" };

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
      <span
        className="w-1 h-1 rounded-full flex-shrink-0"
        style={{ background: cfg.color }}
      />
      {cfg.label}
    </span>
  );
}
