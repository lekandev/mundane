import LineCluster from "@/components/ui/LineCluster";

const PRINCIPLES = [
  {
    number: "01",
    title: "Humans are for judgment, not toil.",
    body: "The work worth paying a human for is the work that requires a human. Everything else is overhead. We built Mundane to eat that overhead.",
  },
  {
    number: "02",
    title: "Confidence over breadth.",
    body: "We don't try to solve every problem. Forge tells you when an issue is too complex. Kin tells you when it's not sure. Honest uncertainty is better than confident wrong.",
  },
  {
    number: "03",
    title: "Invisible when it's working.",
    body: "The best version of Mundane is the one you don't notice. Your issues get fixed. Your household runs. You wake up and the mundane is done.",
  },
];

export default function Philosophy() {
  return (
    <section className="py-20" style={{ background: "var(--surface-alt)" }}>
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Divider cluster */}
        <div className="mb-14 overflow-hidden h-[40px]" aria-hidden="true">
          <LineCluster preset="divider" color="var(--border-bright)" className="w-full h-[40px]" />
        </div>

        <div className="grid md:grid-cols-[1fr_2fr] gap-16 items-start">
          <div>
            <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
              Philosophy
            </p>
            <h2 className="font-display text-[42px] font-black text-[var(--text-primary)] tracking-tight leading-tight">
              The mundane<br />
              <span style={{ color: "var(--accent)" }}>doesn't need you.</span>
            </h2>
          </div>

          <div className="space-y-10">
            {PRINCIPLES.map((p, i) => (
              <div
                key={p.number}
                className="flex gap-6"
                style={{
                  paddingBottom: i < PRINCIPLES.length - 1 ? "2.5rem" : 0,
                  borderBottom: i < PRINCIPLES.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <span
                  className="font-mono text-[13px] pt-1 flex-shrink-0"
                  style={{ color: "var(--text-dim)" }}
                >
                  {p.number}
                </span>
                <div>
                  <h3 className="text-[18px] font-semibold text-[var(--text-primary)] mb-2 leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)] leading-[1.65]">
                    {p.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
