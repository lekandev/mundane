import Header from "@/components/layout/Header";
import Button from "@/components/ui/Button";
import Link from "next/link";

export const metadata = { title: "Connect GitHub — Forge" };

const APP_SLUG = process.env.NEXT_PUBLIC_GITHUB_APP_SLUG;

export default function ForgeConnectPage() {
  const installUrl = `https://github.com/apps/${APP_SLUG}/installations/new`;

  return (
    <>
      <Header title="Connect GitHub" />

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-[480px] w-full">

          <div className="text-center mb-10">
            <div
              className="w-14 h-14 rounded-[12px] flex items-center justify-center mx-auto mb-5"
              style={{ background: "var(--surface-alt)", border: "1px solid var(--border)" }}
            >
              <GitHubIcon />
            </div>
            <h1 className="font-display text-[28px] font-black text-[var(--text-primary)] mb-2">
              Connect a GitHub repo
            </h1>
            <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Install the Mundane GitHub App on the repos you want Forge to watch.
              It needs read access to issues and write access to create pull requests.
            </p>
          </div>

          <div
            className="p-5 rounded-[8px] mb-6 space-y-3"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {[
              ["Issues",       "Read/write — to triage and comment"],
              ["Pull requests","Write — to open fix PRs"],
              ["Contents",     "Read/write — to read files and commit changes"],
            ].map(([perm, desc]) => (
              <div key={perm} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "var(--conf-high)" }} />
                <div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">{perm}</p>
                  <p className="text-[12px] text-[var(--text-secondary)]">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <a href={installUrl} className="block">
            <Button className="w-full" size="lg">
              <GitHubIcon size={16} />
              Install Mundane on GitHub
            </Button>
          </a>

          <p className="text-center text-[12px] text-[var(--text-dim)] mt-4">
            You can choose which repos to install on. You can remove access at any time.
          </p>

          <div className="text-center mt-6">
            <Link
              href="/forge"
              className="text-[13px] text-[var(--text-secondary)]"
              style={{ transition: "color 150ms var(--ease-out)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >
              ← Back to Forge
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

function GitHubIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M10 0C4.477 0 0 4.477 0 10c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.138 18.163 20 14.418 20 10c0-5.523-4.477-10-10-10z"/>
    </svg>
  );
}