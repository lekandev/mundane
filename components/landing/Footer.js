import Link from "next/link";
import LineCluster from "@/components/ui/LineCluster";

const LINKS = {
  Product: [
    { label: "Forge",     href: "/product/forge" },
    { label: "Kin",       href: "/product/kin" },
    { label: "Pricing",   href: "/#pricing" },
    { label: "Changelog", href: "/changelog" },
  ],
  Company: [
    { label: "About",       href: "/about" },
    { label: "Blog",        href: "/blog" },
    { label: "Twitter / X", href: "https://x.com/mundane_so" },
  ],
  Legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms",   href: "/terms" },
  ],
};

export default function Footer() {
  return (
    <footer
      className="border-t"
      style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
    >
      <div className="overflow-hidden h-[32px] opacity-30" aria-hidden="true">
        <LineCluster preset="divider" color="var(--border-bright)" className="w-full h-[32px]" />
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr] gap-10">
          <div className="col-span-2 md:col-span-1">
            <span className="font-display text-[20px] font-black text-[var(--text-primary)] tracking-tight">
              mundane
            </span>
            <p className="text-[13px] text-[var(--text-secondary)] mt-2 leading-relaxed max-w-[220px]">
              AI handles the mundane.
              You focus on what actually needs you.
            </p>
          </div>

          {Object.entries(LINKS).map(([group, items]) => (
            <div key={group}>
              <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--text-dim)] mb-3">
                {group}
              </p>
              <ul className="space-y-2">
                {items.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-[13px] text-[var(--text-secondary)] transition-color hover-text-primary"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-12 pt-6 flex items-center justify-between"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <p className="text-[12px] font-mono text-[var(--text-dim)]">
            © {new Date().getFullYear()} Mundane. All rights reserved.
          </p>
          <p className="text-[12px] font-mono text-[var(--text-dim)]">
            Built with taste.
          </p>
        </div>
      </div>
    </footer>
  );
}