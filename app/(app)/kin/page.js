import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/layout/Header";
import Button from "@/components/ui/Button";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import FamilyFeed from "@/components/kin/FamilyFeed";
import ListWidget from "@/components/kin/ListWidget";
import CalendarWidget from "@/components/kin/CalendarWidget";
import ExpenseWidget from "@/components/kin/ExpenseWidget";
import BriefingPreview from "@/components/kin/BriefingPreview";
import LineCluster from "@/components/ui/LineCluster";

export const metadata = { title: "Kin" };

export default async function KinPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("*, kin_members(id, name)")
    .eq("workspace_id", membership.workspace_id)
    .single();

  if (!family) {
    return (
      <>
        <Header
          title="Kin"
          actions={
            <Link href="/kin/connect"><Button size="sm">Set up Kin</Button></Link>
          }
        />
        <main className="flex-1 flex items-center justify-center p-6">
          <KinEmptyState />
        </main>
      </>
    );
  }

  // Load all widget data in parallel
  const today = new Date().toISOString().split("T")[0];
  const inFour = new Date(Date.now() + 4 * 86400000).toISOString().split("T")[0];

  const [
    { data: messages },
    { data: lists },
    { data: events },
    { data: expenses },
  ] = await Promise.all([
    supabase.from("kin_messages").select("*").eq("family_id", family.id).order("created_at", { ascending: false }).limit(6),
    supabase.from("kin_lists").select("id, name, kin_list_items(id, content, checked)").eq("family_id", family.id),
    supabase.from("kin_calendar_events").select("*, member:kin_members(name)").eq("family_id", family.id).gte("event_date", today).lte("event_date", inFour).order("event_date").order("event_time"),
    supabase.from("kin_expenses").select("*, payer:kin_members!paid_by(name)").eq("family_id", family.id).eq("settled", false).order("created_at", { ascending: false }).limit(8),
  ]);

  const isConnected = !!(family.telegram_chat_id || family.whatsapp_number);

  return (
    <>
      <Header
        title="Kin"
        actions={
          <Link href="/kin/connect">
            <Button size="sm" variant="outlined">+ Add member</Button>
          </Link>
        }
      />

      <main className="flex-1 p-6 dot-grid">
        <div className="max-w-[1200px] mx-auto space-y-6">

          {/* Family header */}
          <div className="flex items-center justify-between animate-fade-up stagger-1">
            <div className="flex items-center gap-4">
              <div>
                <h2 className="text-[20px] font-display font-black text-[var(--text-primary)]">
                  {family.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <StatusBadge status={isConnected ? "connected" : "disconnected"} />
                  {family.platform && (
                    <span className="text-[12px] font-mono text-[var(--text-dim)] capitalize">
                      via {family.platform}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {/* Member avatars */}
            <div className="flex -space-x-1.5">
              {family.kin_members?.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white border-2"
                  style={{
                    background: "var(--kin-accent)",
                    borderColor: "var(--bg)",
                  }}
                  title={m.name}
                >
                  {m.name[0].toUpperCase()}
                </div>
              ))}
            </div>
          </div>

          {/* 2x2 widget grid */}
          <div className="grid md:grid-cols-2 gap-5 animate-fade-up stagger-2">
            <Widget
              title="Lists"
              accent="var(--kin-accent)"
              href="/kin/lists"
            >
              <ListWidget lists={lists ?? []} familyId={family.id} />
            </Widget>

            <Widget title="Next 4 days" accent="var(--kin-accent)">
              <CalendarWidget events={events ?? []} />
            </Widget>

            <Widget
              title="Expenses"
              accent="var(--kin-accent)"
              href="/kin/expenses"
            >
              <ExpenseWidget expenses={expenses ?? []} members={family.kin_members} />
            </Widget>

            <Widget title="Recent messages" accent="var(--kin-accent)">
              <FamilyFeed messages={messages ?? []} />
            </Widget>
          </div>

          {/* Morning briefing */}
          <div
            className="p-5 rounded-[8px] animate-fade-up stagger-3"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <BriefingPreview family={family} briefingText={null} />
          </div>

        </div>
      </main>
    </>
  );
}

function Widget({ title, accent, href, children }) {
  const inner = (
    <div
      className="p-5 rounded-[8px] h-full"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <LineCluster preset="card" count={6} color={accent} className="h-[16px] w-[24px]" />
          <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">{title}</h3>
        </div>
        {href && (
          <Link
            href={href}
            className="text-[12px] text-[var(--text-secondary)]"
            style={{ transition: "color 150ms var(--ease-out)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--kin-accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
          >
            View all →
          </Link>
        )}
      </div>
      {children}
    </div>
  );

  return inner;
}

function KinEmptyState() {
  return (
    <div className="text-center">
      <div className="mb-6 opacity-40">
        <LineCluster preset="hero" count={20} color="var(--kin-accent)" className="h-[80px] w-[160px] mx-auto" />
      </div>
      <h2 className="font-display text-[28px] font-black text-[var(--text-primary)] mb-3">
        Set up your family
      </h2>
      <p className="text-[15px] text-[var(--text-secondary)] mb-8 max-w-[340px] mx-auto">
        Add Kin to your Telegram group and it will manage lists,
        expenses, and the calendar — all from the chat.
      </p>
      <Link href="/kin/connect">
        <Button>Set up Kin</Button>
      </Link>
    </div>
  );
}