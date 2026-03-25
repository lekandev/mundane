export default function CalendarWidget({ events }) {
  if (!events?.length) {
    return (
      <p className="text-[13px] text-[var(--text-dim)] py-2">
        No events in the next few days. Ask Kin to add one.
      </p>
    );
  }

  // Group by date
  const byDate = events.reduce((acc, evt) => {
    const d = evt.event_date;
    if (!acc[d]) acc[d] = [];
    acc[d].push(evt);
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      {Object.entries(byDate).map(([date, dayEvents], i) => (
        <div key={date} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
          <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-1.5">
            {formatDay(date)}
          </p>
          <div className="space-y-1.5">
            {dayEvents.map((evt) => (
              <div key={evt.id} className="flex items-center gap-2">
                <span
                  className="text-[12px] font-mono text-[var(--text-dim)] w-12 flex-shrink-0"
                >
                  {evt.event_time ? evt.event_time.slice(0, 5) : "—"}
                </span>
                <span className="text-[13px] text-[var(--text-primary)] flex-1">{evt.title}</span>
                {evt.member?.name && (
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0"
                    style={{ background: "var(--kin-accent)" }}
                    title={evt.member.name}
                  >
                    {evt.member.name[0].toUpperCase()}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function formatDay(dateStr) {
  const date  = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff  = Math.round((date - today) / 86400000);

  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}
