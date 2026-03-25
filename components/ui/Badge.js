import { cn } from "@/lib/utils";

const variants = {
  default: "bg-[var(--surface-alt)] text-[var(--text-secondary)] border-[var(--border)]",
  accent:  "bg-[var(--accent-subtle)] text-[var(--accent)] border-[color:color-mix(in_srgb,var(--accent)_30%,transparent)]",
  green:   "bg-[color-mix(in_srgb,#2D6A4F_10%,transparent)] text-[#2D6A4F] border-[color-mix(in_srgb,#2D6A4F_30%,transparent)]",
  red:     "bg-[color-mix(in_srgb,#C0392B_10%,transparent)] text-[#C0392B] border-[color-mix(in_srgb,#C0392B_30%,transparent)]",
  purple:  "bg-[color-mix(in_srgb,#8E44AD_10%,transparent)] text-[#8E44AD] border-[color-mix(in_srgb,#8E44AD_30%,transparent)]",
  blue:    "bg-[color-mix(in_srgb,#2980B9_10%,transparent)] text-[#2980B9] border-[color-mix(in_srgb,#2980B9_30%,transparent)]",
};

export default function Badge({ variant = "default", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5",
        "text-[11px] font-mono uppercase tracking-[0.08em]",
        "rounded-[4px] border",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
