import Link from "next/link";
import Nav from "@/components/landing/Nav";
import Footer from "@/components/landing/Footer";
import Button from "@/components/ui/Button";
import LineCluster from "@/components/ui/LineCluster";

export const metadata = {
  title: "Kin — Mundane",
  description: "Your family, organized from a single group chat. Lists, expenses, calendars, and a daily briefing — all via Telegram.",
};

const CAPABILITIES = [
  {
    icon: "📝",
    title: "Lists",
    examples: [
      '"Kin, add oat milk to the shopping list"',
      '"What\'s on the shopping list?"',
      '"Check off eggs"',
    ],
  },
  {
    icon: "💸",
    title: "Expenses",
    examples: [
      '"Kin, I paid $84 for groceries, split between all of us"',
      '"What do we owe each other?"',
      '"Settle the grocery expense"',
    ],
  },
  {
    icon: "📅",
    title: "Calendar",
    examples: [
      '"Add dentist at 3pm Thursday for Emma"',
      '"What\'s happening this week?"',
      '"Any conflicts on Saturday?"',
    ],
  },
  {
    icon: "🌅",
    title: "Briefing",
    examples: [
      "Every morning, Kin sends a summary of today's events",
      "Outstanding expenses, upcoming deadlines",
      "Fully customizable time and content",
    ],
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your family",
    body: "Name your family and add members. Takes 60 seconds.",
  },
  {
    step: "02",
    title: "Add Kin to your group chat",
    body: "Add the Kin bot to your existing Telegram family group. No new app to install.",
  },
  {
    step: "03",
    title: "Just talk to it",
    body: 'Say "Kin, add milk to the shopping list." Kin understands natural language — no commands to memorize.',
  },
  {
    step: "04",
    title: "Wake up to a briefing",
    body: "Every morning, Kin summarizes the day's events, outstanding expenses, and anything your family needs to know.",
  },
];

export default function KinPage() {
  return (
    <>
      <Nav />

      <main>
        {/* Hero */}
        <section className="relative min-h-[80vh] flex items-center pt-14 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[200px] opacity-25" aria-hidden="true">
            <LineCluster preset="hero" color="var(--kin-accent)" className="w-full h-[180px]" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6 animate-fade-up stagger-1">
                <LineCluster preset="card" count={10} color="var(--kin-accent)" className="h-[20px] w-[40px]" />
                <span className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)]">
                  Kin
                </span>
              </div>

              <h1
                className="font-display text-[58px] leading-[1.0] font-black text-[var(--text-primary)] tracking-tight mb-6 animate-fade-up stagger-2"
              >
                Your family,{" "}
                <span style={{ color: "var(--kin-accent)" }}>organized.</span>
              </h1>

              <p className="text-[18px] text-[var(--text-secondary)] leading-[1.6] mb-10 max-w-[440px] animate-fade-up stagger-3">
                Add Kin to your family's Telegram group. It handles lists, splits expenses,
                knows everyone's calendar, and sends a morning briefing.
                No app. No onboarding. Just chat.
              </p>

              <div className="flex items-center gap-3 animate-fade-up stagger-4">
                <Link href="/signup">
                  <Button size="lg" style={{ background: "var(--kin-accent)" }}>
                    Set up Kin
                  </Button>
                </Link>
                <Link href="#capabilities">
                  <Button size="lg" variant="outlined">See what it does</Button>
                </Link>
              </div>
            </div>

            {/* Chat preview */}
            <div className="hidden md:block animate-fade-up stagger-3">
              <ChatPreview />
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section
          id="capabilities"
          className="py-20 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-14">
              <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
                What Kin handles
              </p>
              <h2 className="font-display text-[42px] font-black text-[var(--text-primary)] tracking-tight">
                Say it. Kin does it.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.title}
                  className="p-6 rounded-[8px]"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-[20px]">{cap.icon}</span>
                    <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">{cap.title}</h3>
                  </div>
                  <ul className="space-y-2">
                    {cap.examples.map((ex) => (
                      <li
                        key={ex}
                        className="text-[13px] font-mono text-[var(--text-secondary)] pl-3"
                        style={{ borderLeft: `2px solid color-mix(in srgb, var(--kin-accent) 40%, transparent)` }}
                      >
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          className="py-20"
          style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-14">
              <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
                Setup
              </p>
              <h2 className="font-display text-[42px] font-black text-[var(--text-primary)] tracking-tight">
                Live in 5 minutes.
              </h2>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.step}>
                  <span className="font-mono text-[12px] text-[var(--text-dim)] block mb-3">{step.step}</span>
                  <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mb-2">{step.title}</h3>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-[1.65]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* No new apps pitch */}
        <section className="py-20">
          <div className="max-w-[860px] mx-auto px-6 text-center">
            <h2 className="font-display text-[40px] font-black text-[var(--text-primary)] tracking-tight mb-4">
              No app to install.
            </h2>
            <p className="text-[16px] text-[var(--text-secondary)] leading-[1.65] max-w-[560px] mx-auto mb-10">
              Your family already uses Telegram. Kin lives there. No new app, no new login,
              no convincing your family to use Yet Another Tool. Just add the bot to your group.
            </p>
            <Link href="/signup">
              <Button size="lg" style={{ background: "var(--kin-accent)" }}>
                Start for free
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

// ─── Chat preview ─────────────────────────────────────────────────────────────

const MESSAGES = [
  { sender: "Sarah", text: "Kin, add oat milk and bread to the shopping list", isKin: false },
  { sender: "Kin",   text: "Added oat milk and bread to the shopping list ✓", isKin: true },
  { sender: "Tom",   text: "I paid $120 for groceries — split between me, Sarah, and Emma", isKin: false },
  { sender: "Kin",   text: "Logged $120 for groceries paid by Tom. Sarah and Emma each owe $40.", isKin: true },
  { sender: "Emma",  text: "What's on this week?", isKin: false },
  { sender: "Kin",   text: "Mon: dentist 3pm (Emma). Wed: school play 6pm (all). Fri: nothing scheduled.", isKin: true },
];

function ChatPreview() {
  return (
    <div
      className="rounded-[10px] overflow-hidden shadow-2xl"
      style={{ border: "1px solid var(--border)" }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3"
        style={{ background: "var(--surface-alt)", borderBottom: "1px solid var(--border)" }}
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
          style={{ background: "var(--kin-accent)" }}
        >
          K
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[var(--text-primary)]">The Millers + Kin</p>
          <p className="text-[11px] text-[var(--text-dim)]">4 members</p>
        </div>
      </div>

      {/* Messages */}
      <div
        className="p-3 space-y-2"
        style={{ background: "var(--surface)", minHeight: 280 }}
      >
        {MESSAGES.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.isKin ? "justify-start" : "justify-end"} animate-fade-up`}
            style={{ animationDelay: `${200 + i * 80}ms` }}
          >
            <div
              className="max-w-[80%] px-3 py-2 rounded-[8px]"
              style={{
                background: msg.isKin
                  ? `color-mix(in srgb, var(--kin-accent) 10%, transparent)`
                  : "var(--surface-alt)",
                border: `1px solid ${msg.isKin
                  ? "color-mix(in srgb, var(--kin-accent) 25%, transparent)"
                  : "var(--border)"}`,
              }}
            >
              {!msg.isKin && (
                <p
                  className="text-[10px] font-semibold mb-0.5"
                  style={{ color: "var(--text-dim)" }}
                >
                  {msg.sender}
                </p>
              )}
              <p
                className="text-[12px] leading-[1.5]"
                style={{ color: msg.isKin ? "var(--kin-accent)" : "var(--text-primary)" }}
              >
                {msg.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}