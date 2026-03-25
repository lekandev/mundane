"use client";

import { cn } from "@/lib/utils";

const variants = {
  primary:  "bg-[var(--text-primary)] text-white border border-transparent",
  accent:   "bg-[var(--accent)] text-white border border-transparent",
  outlined: "bg-transparent text-[var(--text-primary)] border border-[var(--border-bright)]",
  ghost:    "bg-transparent text-[var(--text-secondary)] border border-transparent",
};

const sizes = {
  sm: "px-3 py-1.5 text-[13px] font-medium",
  md: "px-4 py-2   text-[14px] font-medium",
  lg: "px-5 py-2.5 text-[15px] font-semibold",
};

export default function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  disabled,
  loading,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[6px] cursor-pointer",
        "transition-colors duration-150",
        "active:scale-[0.97] active:transition-transform active:duration-[120ms]",
        "[transition-property:background-color,border-color,color]",
        "[transition-timing-function:var(--ease-out)]",
        "@media(hover:hover){hover:opacity-90}",
        "disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100",
        variants[variant],
        sizes[size],
        className
      )}
      style={{
        transitionTimingFunction: "var(--ease-out)",
      }}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-label="Loading"
    >
      <circle
        cx="7" cy="7" r="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.3"
      />
      <path
        d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
