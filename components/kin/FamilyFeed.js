import { formatRelative, truncate } from "@/lib/utils";

export default function FamilyFeed({ messages }) {
  if (!messages?.length) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-[13px] text-[var(--text-dim)]">No messages yet. Send "Hello Kin" in your group chat.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg, i) => (
        <div
          key={msg.id}
          className="animate-fade-up"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          {/* User message */}
          <div className="flex items-start gap-2 mb-1">
            <Avatar name={msg.sender_name} />
            <div>
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                  {msg.sender_name}
                </span>
                <span className="text-[11px] font-mono text-[var(--text-dim)]">
                  {formatRelative(msg.created_at)}
                </span>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {truncate(msg.message, 120)}
              </p>
            </div>
          </div>

          {/* Kin response */}
          {msg.response && (
            <div className="flex items-start gap-2 ml-8">
              <KinAvatar />
              <div>
                <span className="text-[12px] font-semibold text-[var(--kin-accent)] mb-0.5 block">
                  Kin
                </span>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  {truncate(msg.response, 140)}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Avatar({ name }) {
  const initial = name?.[0]?.toUpperCase() ?? "?";
  return (
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mt-0.5"
      style={{ background: "var(--text-secondary)" }}
    >
      {initial}
    </div>
  );
}

function KinAvatar() {
  return (
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mt-0.5"
      style={{ background: "var(--kin-accent)" }}
    >
      K
    </div>
  );
}
