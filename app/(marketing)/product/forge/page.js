import Link from "next/link";
import Nav from "@/components/landing/Nav";
import Footer from "@/components/landing/Footer";
import Button from "@/components/ui/Button";
import LineCluster from "@/components/ui/LineCluster";

export const metadata = {
  title: "Forge — Mundane",
  description: "Your GitHub issues, handled automatically. Forge watches every new issue, assesses complexity, and opens a PR with the fix.",
};

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Connect your repo",
    body: "Install the Mundane GitHub App in one click. Choose which repos Forge watches — you stay in full control.",
  },
  {
    step: "02",
    title: "Issue opens",
    body: "GitHub sends Forge a webhook. Forge reads the issue title, body, and recent comments.",
  },
  {
    step: "03",
    title: "Analysis",
    body: "Forge assesses complexity (simple / moderate / complex / too-complex) and confidence. If it's not sure, it skips and tells you why.",
  },
  {
    step: "04",
    title: "Solution",
    body: "Forge reads the relevant files, generates the minimal change, and commits it to a new branch.",
  },
  {
    step: "05",
    title: "Pull request",
    body: "A PR opens with a clear explanation, test steps, and scope notes. You review, approve, and merge.",
  },
];

const STATUSES = [
  { label: "Queued",      color: "var(--status-queued)",    desc: "Received, not yet processed" },
  { label: "Analyzing",   color: "var(--status-analyzing)", desc: "Assessing complexity + confidence" },
  { label: "In Progress", color: "var(--status-progress)",  desc: "Reading files, generating fix" },
  { label: "PR Open",     color: "var(--status-pr)",        desc: "Pull request opened for review" },
  { label: "Merged",      color: "var(--status-merged)",    desc: "Fix merged into main" },
  { label: "Skipped",     color: "var(--status-queued)",    desc: "Too complex or low confidence" },
];

export default function ForgePage() {
  return (
    <>
      <Nav />

      <main>
        {/* Hero */}
        <section className="relative min-h-[80vh] flex items-center pt-14 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[200px] opacity-30" aria-hidden="true">
            <LineCluster preset="hero" color="var(--accent)" className="w-full h-[180px]" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6 animate-fade-up stagger-1">
                <LineCluster preset="card" count={10} color="var(--accent)" className="h-[20px] w-[40px]" />
                <span className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)]">
                  Forge
                </span>
              </div>

              <h1
                className="font-display text-[58px] leading-[1.0] font-black text-[var(--text-primary)] tracking-tight mb-6 animate-fade-up stagger-2"
              >
                Your GitHub issues,{" "}
                <span style={{ color: "var(--accent)" }}>handled.</span>
              </h1>

              <p className="text-[18px] text-[var(--text-secondary)] leading-[1.6] mb-10 max-w-[440px] animate-fade-up stagger-3">
                Connect a repo. Forge watches every new issue, assesses what it can fix with confidence,
                and opens a pull request — while you sleep.
              </p>

              <div className="flex items-center gap-3 animate-fade-up stagger-4">
                <Link href="/signup">
                  <Button size="lg" variant="accent">Connect a repo</Button>
                </Link>
                <Link href="#how">
                  <Button size="lg" variant="outlined">See how it works</Button>
                </Link>
              </div>
            </div>

            {/* Live board preview */}
            <div className="hidden md:block animate-fade-up stagger-3">
              <BoardPreview />
            </div>
          </div>
        </section>

        {/* Status legend */}
        <section
          className="py-12 border-t border-b"
          style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <p className="text-[12px] font-mono uppercase tracking-[0.1em] text-[var(--text-dim)] mb-5">
              Issue lifecycle
            </p>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {STATUSES.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
                    <span className="text-[12px] font-mono font-medium" style={{ color: s.color }}>
                      {s.label}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--text-dim)]">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-14">
              <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
                How it works
              </p>
              <h2 className="font-display text-[42px] font-black text-[var(--text-primary)] tracking-tight">
                Zero configuration.<br />Just connect and go.
              </h2>
            </div>

            <div className="space-y-0">
              {HOW_IT_WORKS.map((step, i) => (
                <div
                  key={step.step}
                  className="grid md:grid-cols-[80px_1fr] gap-6 py-8"
                  style={{
                    borderTop: "1px solid var(--border)",
                    borderBottom: i === HOW_IT_WORKS.length - 1 ? "1px solid var(--border)" : "none",
                  }}
                >
                  <span className="font-mono text-[13px] text-[var(--text-dim)] pt-1">{step.step}</span>
                  <div>
                    <h3 className="text-[18px] font-semibold text-[var(--text-primary)] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-[15px] text-[var(--text-secondary)] leading-[1.65] max-w-[540px]">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What Forge won't touch */}
        <section
          className="py-16"
          style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}
        >
          <div className="max-w-[860px] mx-auto px-6">
            <h2 className="font-display text-[32px] font-black text-[var(--text-primary)] tracking-tight mb-3">
              Honest about what it can't do.
            </h2>
            <p className="text-[16px] text-[var(--text-secondary)] leading-[1.65] mb-8">
              Forge marks issues as <strong>too-complex</strong> or <strong>low confidence</strong> and skips them
              rather than producing something wrong. It tells you why. You handle those manually.
            </p>
            <div className="grid md:grid-cols-3 gap-5">
              {[
                { title: "Architecture decisions", desc: "System design, refactors, and migrations require human judgment." },
                { title: "External dependencies", desc: "If the fix needs a package update or API key, Forge flags it." },
                { title: "Ambiguous requirements", desc: "If the issue is unclear or has conflicting comments, Forge skips." },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-[8px]"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[14px] font-semibold text-[var(--text-primary)] mb-1">{item.title}</p>
                  <p className="text-[13px] text-[var(--text-secondary)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 text-center">
          <div className="max-w-[560px] mx-auto px-6">
            <h2 className="font-display text-[40px] font-black text-[var(--text-primary)] tracking-tight mb-4">
              Start fixing issues tonight.
            </h2>
            <p className="text-[16px] text-[var(--text-secondary)] mb-8">
              14-day free trial. Connect in 2 minutes.
            </p>
            <Link href="/signup">
              <Button size="lg" variant="accent">Get started free</Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

// ─── Board preview ────────────────────────────────────────────────────────────

const PREVIEW_ISSUES = [
  { num: "#438", title: "TypeError in payment hook",           status: "merged",      color: "var(--status-merged)",    time: "4m ago" },
  { num: "#437", title: "404 on /api/users/:id when unauthenticated", status: "pr_open", color: "var(--status-pr)",   time: "12m ago" },
  { num: "#436", title: "Pagination broken on mobile",        status: "in_progress", color: "var(--status-progress)",  time: "18m ago" },
  { num: "#435", title: "Race condition in job queue",         status: "analyzing",   color: "var(--status-analyzing)", time: "22m ago" },
  { num: "#434", title: "Refactor entire auth system",         status: "skipped",     color: "var(--status-queued)",    time: "1h ago" },
];

function BoardPreview() {
  return (
    <div
      className="rounded-[10px] overflow-hidden shadow-2xl"
      style={{ border: "1px solid var(--border)" }}
    >
      {/* Titlebar */}
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ background: "var(--surface-alt)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="text-[12px] font-mono text-[var(--text-secondary)]">forge / acme-corp/api</span>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-wide text-[var(--conf-high)]">live</span>
      </div>

      {/* Issues */}
      <div style={{ background: "var(--surface)" }}>
        {PREVIEW_ISSUES.map((issue, i) => (
          <div
            key={issue.num}
            className="px-4 py-3 flex items-center gap-3 animate-fade-up"
            style={{
              borderBottom: i < PREVIEW_ISSUES.length - 1 ? "1px solid var(--border)" : "none",
              animationDelay: `${300 + i * 60}ms`,
            }}
          >
            <span className="text-[11px] font-mono text-[var(--text-dim)] w-9 flex-shrink-0">{issue.num}</span>
            <span className="text-[13px] font-medium text-[var(--text-primary)] flex-1 truncate">{issue.title}</span>
            <span
              className="text-[10px] font-mono uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-[3px] flex-shrink-0"
              style={{
                color: issue.color,
                background: `color-mix(in srgb, ${issue.color} 12%, transparent)`,
                border: `1px solid color-mix(in srgb, ${issue.color} 28%, transparent)`,
              }}
            >
              {issue.status.replace("_", " ")}
            </span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        className="px-4 py-2"
        style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}
      >
        <span className="text-[11px] text-[var(--text-secondary)]">3 merged this week · 0 human hours spent</span>
      </div>
    </div>
  );
}