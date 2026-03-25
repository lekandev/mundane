import { cn } from "@/lib/utils";

export default function MetricCard({ label, value, change, changeLabel, className }) {
  const isPositive = change > 0;
  const hasChange  = change !== undefined && change !== null;

  return (
    <div
      className={cn(
        "bg-[var(--surface)] border border-[var(--border)] rounded-[8px] p-6",
        className
      )}
    >
      <p className="text-[13px] text-[var(--text-dim)] mb-2">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <span className="text-[40px] font-bold leading-none text-[var(--text-primary)]">
          {value}
        </span>
        {hasChange && (
          <span
            className="text-[13px] font-semibold pb-0.5"
            style={{ color: isPositive ? "var(--conf-high)" : "var(--conf-low)" }}
          >
            {isPositive ? "↑" : "↓"} {Math.abs(change)}%{changeLabel ? ` ${changeLabel}` : ""}
          </span>
        )}
      </div>
    </div>
  );
}
