import Link from "next/link";
import Button from "@/components/ui/Button";

const PLANS = [
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "One workspace. Everything you need to get started.",
    features: [
      "Forge — 1 repo connected",
      "Up to 100 issues/month",
      "Kin — 1 family group",
      "Up to 5 members",
      "7-day issue history",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/signup?plan=pro",
    highlighted: false,
  },
  {
    name: "Team",
    price: "$79",
    period: "/month",
    description: "Multiple repos, multiple families, one workspace.",
    features: [
      "Forge — unlimited repos",
      "Unlimited issues",
      "Kin — unlimited groups",
      "Unlimited members",
      "90-day history + analytics",
      "Priority support",
      "SSO (coming soon)",
    ],
    cta: "Start free trial",
    href: "/signup?plan=team",
    highlighted: true,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 max-w-[1200px] mx-auto px-6">
      <div className="text-center mb-14">
        <p className="text-[13px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] mb-3">
          Pricing
        </p>
        <h2 className="font-display text-[48px] font-black text-[var(--text-primary)] tracking-tight">
          Simple pricing.
        </h2>
        <p className="text-[16px] text-[var(--text-secondary)] mt-3">
          14-day free trial. No credit card required.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-[800px] mx-auto">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className="rounded-[8px] p-8 flex flex-col"
            style={{
              background: plan.highlighted ? "var(--text-primary)" : "var(--surface)",
              border: `1px solid ${plan.highlighted ? "var(--text-primary)" : "var(--border)"}`,
            }}
          >
            <div className="mb-6">
              <p
                className="text-[13px] font-mono uppercase tracking-[0.1em] mb-1"
                style={{ color: plan.highlighted ? "rgba(255,255,255,0.5)" : "var(--text-dim)" }}
              >
                {plan.name}
              </p>
              <div className="flex items-baseline gap-1 mb-2">
                <span
                  className="font-display text-[48px] font-black leading-none"
                  style={{ color: plan.highlighted ? "#fff" : "var(--text-primary)" }}
                >
                  {plan.price}
                </span>
                <span
                  className="text-[14px]"
                  style={{ color: plan.highlighted ? "rgba(255,255,255,0.5)" : "var(--text-dim)" }}
                >
                  {plan.period}
                </span>
              </div>
              <p
                className="text-[14px]"
                style={{ color: plan.highlighted ? "rgba(255,255,255,0.7)" : "var(--text-secondary)" }}
              >
                {plan.description}
              </p>
            </div>

            <ul className="space-y-2.5 mb-8 flex-1">
              {plan.features.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 text-[14px]"
                  style={{ color: plan.highlighted ? "rgba(255,255,255,0.8)" : "var(--text-secondary)" }}
                >
                  <CheckIcon highlighted={plan.highlighted} />
                  {f}
                </li>
              ))}
            </ul>

            <Link href={plan.href}>
              <Button
                variant={plan.highlighted ? "accent" : "outlined"}
                className="w-full"
              >
                {plan.cta}
              </Button>
            </Link>
          </div>
        ))}
      </div>

      <p className="text-center text-[13px] text-[var(--text-dim)] mt-8">
        Need something custom?{" "}
        <a href="mailto:hello@mundane.so" style={{ color: "var(--text-secondary)" }}>
          Talk to us.
        </a>
      </p>
    </section>
  );
}

function CheckIcon({ highlighted }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      className="mt-0.5 flex-shrink-0"
    >
      <circle
        cx="7"
        cy="7"
        r="6.5"
        stroke={highlighted ? "rgba(255,255,255,0.3)" : "var(--border-bright)"}
      />
      <path
        d="M4 7l2 2 4-4"
        stroke={highlighted ? "#fff" : "var(--text-secondary)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
