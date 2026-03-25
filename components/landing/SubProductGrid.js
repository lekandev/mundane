import Link from "next/link";
import LineCluster from "@/components/ui/LineCluster";

const PRODUCTS = [
  {
    id: "forge",
    name: "Forge",
    tagline: "Your GitHub issues, handled.",
    description:
      "Connect your repo. Forge watches every new issue, assesses complexity, and — when confident — opens a pull request with the fix. No prompt needed.",
    accent: "var(--accent)",
    clusterColor: "var(--accent)",
    href: "/product/forge",
    features: [
      "Triage and classify every issue",
      "Assess complexity and confidence",
      "Generate and open PRs automatically",
      "Full diff viewer and audit log",
    ],
    status: "Available now",
  },
  {
    id: "kin",
    name: "Kin",
    tagline: "Your family, organized.",
    description:
      "Add Kin to your family Telegram group. It tracks lists, splits expenses, knows everyone's calendar, and sends a morning briefing. No app to install.",
    accent: "var(--kin-accent)",
    clusterColor: "var(--kin-accent)",
    href: "/product/kin",
    features: [
      "Shopping lists via natural language",
      "Expense splitting and settlement",
      "Shared calendar awareness",
      "Daily morning briefing",
    ],
    status: "Available now",
  },
  {
    id: "clerk",
    name: "Clerk",
    tagline: "Coming soon.",
    description:
      "The third agent in the Mundane suite. What runs in the background of your business so you don't have to?",
    accent: "var(--text-dim)",
    clusterColor: "var(--border-bright)",
    href: "#",
    features: [],
    status: "Coming soon",
    locked: true,
  },
];

export default function SubProductGrid() {
  return (
    <section id="products" className="py-20 max-w-[1200px] mx-auto px-6">
      <div className="mb-14">
        <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
          The suite
        </p>
        <h2 className="font-display text-[48px] font-black text-[var(--text-primary)] tracking-tight leading-tight">
          Three agents.<br />One workspace.
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  const inner = (
    <div
      className="h-full flex flex-col rounded-[8px] overflow-hidden card"
      style={{ opacity: product.locked ? 0.6 : 1 }}
    >
      {/* Cluster accent strip */}
      <div className="px-6 pt-6 pb-2 overflow-hidden h-[72px] flex items-end">
        <LineCluster
          preset="card"
          count={14}
          color={product.clusterColor}
          className="h-[48px] w-full"
        />
      </div>

      <div className="px-6 pb-6 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <h3
            className="font-display text-[28px] font-black tracking-tight"
            style={{ color: product.accent }}
          >
            {product.name}
          </h3>
          <span
            className="text-[11px] font-mono uppercase tracking-[0.08em]"
            style={{ color: product.locked ? "var(--text-dim)" : "var(--conf-high)" }}
          >
            {product.status}
          </span>
        </div>

        <p className="text-[16px] font-semibold text-[var(--text-primary)] mb-2">
          {product.tagline}
        </p>

        <p className="text-[14px] text-[var(--text-secondary)] leading-[1.6] mb-6 flex-1">
          {product.description}
        </p>

        {product.features.length > 0 && (
          <ul className="space-y-2">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-[13px] text-[var(--text-secondary)]">
                <span
                  className="mt-1 w-1 h-1 rounded-full flex-shrink-0"
                  style={{ background: product.accent }}
                />
                {f}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  if (product.locked) return inner;

  return (
    <Link href={product.href} className="block h-full" style={{ textDecoration: "none" }}>
      {inner}
    </Link>
  );
}