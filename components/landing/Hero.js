"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import LineCluster from "@/components/ui/LineCluster";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-14">
      {/* Line cluster — full width band */}
      <div
        className="absolute top-0 left-0 right-0 h-[180px] flex items-end overflow-hidden"
        aria-hidden="true"
      >
        <div className="w-full px-0 opacity-40">
          <LineCluster preset="hero" color="var(--border-bright)" className="w-full h-[140px]" />
        </div>
      </div>

      <div className="relative max-w-[1200px] mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
        {/* Left — pure type */}
        <div>
          <p
            className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-6 animate-fade-up stagger-1"
          >
            The agentic workspace
          </p>

          <h1
            className="font-display text-[64px] leading-[1.0] font-black text-[var(--text-primary)] tracking-tight mb-6 animate-fade-up stagger-2"
          >
            AI handles<br />
            <span style={{ color: "var(--accent)" }}>the mundane.</span>
          </h1>

          <p
            className="text-[18px] text-[var(--text-secondary)] leading-[1.6] mb-10 max-w-[420px] animate-fade-up stagger-3"
          >
            Fix GitHub issues while you sleep. Run your household
            from a group chat. Let AI take care of the work that
            shouldn't need you.
          </p>

          <div className="flex items-center gap-3 animate-fade-up stagger-4">
            <Link href="/signup">
              <Button size="lg">Start for free</Button>
            </Link>
            <Link href="#products">
              <Button variant="outlined" size="lg">See what it does</Button>
            </Link>
          </div>
        </div>

        {/* Right — live demo card */}
        <div className="hidden md:block animate-fade-up stagger-3">
          <DemoCard />
        </div>
      </div>

      {/* Bottom section divider */}
      <div className="absolute bottom-0 left-0 right-0 h-[60px] overflow-hidden opacity-30" aria-hidden="true">
        <LineCluster preset="divider" color="var(--border-bright)" className="w-full h-[48px]" />
      </div>
    </section>
  );
}

const DEMO_ITEMS = [
  {
    id: "#412",
    title: "Fix null pointer in auth middleware",
    status: "merged",
    label: "merged",
    color: "var(--status-merged)",
    time: "2m ago",
  },
  {
    id: "#411",
    title: "Update deprecated API endpoints",
    status: "pr",
    label: "pr open",
    color: "var(--status-pr)",
    time: "8m ago",
  },
  {
    id: "#410",
    title: "Race condition in queue processor",
    status: "analyzing",
    label: "analyzing",
    color: "var(--status-analyzing)",
    time: "Just now",
  },
];

function DemoCard() {
  return (
    <div
      className="rounded-[12px] overflow-hidden shadow-xl"
      style={{ border: "1px solid var(--border)" }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ background: "var(--surface-alt)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="text-[12px] font-mono text-[var(--text-secondary)]">
            forge / acme-corp
          </span>
        </div>
        <span className="text-[11px] font-mono text-[var(--text-dim)] uppercase tracking-wide">
          live
        </span>
      </div>

      {/* Issue list */}
      <div style={{ background: "var(--surface)" }}>
        {DEMO_ITEMS.map((item, i) => (
          <div
            key={item.id}
            className="px-4 py-3 flex items-center gap-3 animate-fade-up"
            style={{
              borderBottom: i < DEMO_ITEMS.length - 1 ? "1px solid var(--border)" : "none",
              animationDelay: `${400 + i * 80}ms`,
            }}
          >
            <span className="text-[11px] font-mono" style={{ color: "var(--text-dim)", minWidth: 36 }}>
              {item.id}
            </span>
            <span className="text-[13px] font-medium flex-1" style={{ color: "var(--text-primary)" }}>
              {item.title}
            </span>
            <span
              className="text-[10px] font-mono uppercase tracking-[0.08em] px-2 py-0.5 rounded-[4px]"
              style={{
                color: item.color,
                background: `color-mix(in srgb, ${item.color} 10%, transparent)`,
                border: `1px solid color-mix(in srgb, ${item.color} 30%, transparent)`,
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Footer stat */}
      <div
        className="px-4 py-2.5 flex items-center justify-between"
        style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}
      >
        <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
          12 issues resolved this week
        </span>
        <span className="text-[12px] font-semibold" style={{ color: "var(--conf-high)" }}>
          ↑ 40%
        </span>
      </div>
    </div>
  );
}
