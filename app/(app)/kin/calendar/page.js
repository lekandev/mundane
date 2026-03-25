import { createClient } from "@/lib/supabase/server";
import Header from "@/components/layout/Header";
import CalendarWidget from "@/components/kin/CalendarWidget";
import Link from "next/link";

export const metadata = { title: "Calendar — Kin" };

export default async function KinCalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("id, name, kin_members(id, name)")
    .eq("workspace_id", membership.workspace_id)
    .single();

  const today  = new Date().toISOString().split("T")[0];
  const future = new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0];

  const { data: events } = await supabase
    .from("kin_calendar_events")
    .select("*, member:kin_members(name)")
    .eq("family_id", family?.id)
    .gte("event_date", today)
    .lte("event_date", future)
    .order("event_date")
    .order("event_time");

  return (
    <>
      <Header
        title={
          <span className="flex items-center gap-2">
            <Link
              href="/kin"
              className="text-[var(--text-secondary)] transition-color hover-text-primary"
              style={{ transition: "color 150ms var(--ease-out)" }}
            >
              Kin
            </Link>
            <span className="text-[var(--text-dim)]">/</span>
            <span>Calendar</span>
          </span>
        }
      />

      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto space-y-5">

          {/* Members legend */}
          {family?.kin_members?.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap">
              {family.kin_members.map((m) => (
                <div key={m.id} className="flex items-center gap-1.5">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                    style={{ background: "var(--kin-accent)" }}
                  >
                    {m.name[0].toUpperCase()}
                  </div>
                  <span className="text-[12px] text-[var(--text-secondary)]">{m.name}</span>
                </div>
              ))}
            </div>
          )}

          <div
            className="p-6 rounded-[8px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Next 14 days</h2>
              <span className="text-[12px] text-[var(--text-dim)] font-mono">
                {events?.length ?? 0} event{events?.length !== 1 ? "s" : ""}
              </span>
            </div>

            {events?.length ? (
              <CalendarWidget events={events} />
            ) : (
              <div className="py-8 text-center">
                <p className="text-[14px] text-[var(--text-secondary)] mb-2">No events coming up.</p>
                <p className="text-[13px] text-[var(--text-dim)]">
                  Ask Kin to add one: "Add dentist at 3pm Thursday for Emma"
                </p>
              </div>
            )}
          </div>

          <p
            className="text-[12px] text-[var(--text-dim)] text-center"
          >
            Events added via Kin in your Telegram group appear here automatically.
          </p>
        </div>
      </main>
    </>
  );
}