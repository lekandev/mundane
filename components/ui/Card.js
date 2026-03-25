import { cn } from "@/lib/utils";

export default function Card({ className, padding = "md", hoverable = false, children, ...props }) {
  const paddings = { sm: "p-4", md: "p-6", lg: "p-8" };

  return (
    <div
      className={cn(
        "bg-[var(--surface)] border border-[var(--border)] rounded-[8px]",
        hoverable && [
          "[transition:border-color_150ms_var(--ease-out)]",
          "@media(hover:hover){hover:border-[var(--border-bright)]}",
        ],
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
