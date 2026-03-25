import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function Header({ title, actions }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header
      className="h-14 flex items-center justify-between px-6 flex-shrink-0"
      style={{ borderBottom: "1px solid var(--border)", background: "var(--bg)" }}
    >
      <h1 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h1>

      <div className="flex items-center gap-3">
        {actions}
        <UserMenu user={user} />
      </div>
    </header>
  );
}

function UserMenu({ user }) {
  const initial = user?.email?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-[var(--text-secondary)] hidden sm:block">
        {user?.email}
      </span>
      <Link href="/settings">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-semibold text-white"
          style={{ background: "var(--accent)" }}
        >
          {initial}
        </div>
      </Link>
    </div>
  );
}
