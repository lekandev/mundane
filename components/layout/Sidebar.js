"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="11" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="1" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    href: "/forge",
    label: "Forge",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M2 14l4-4 3 3 7-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    href: "/kin",
    label: "Kin",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="6" r="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 16c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
];

const BOTTOM_NAV = [
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M9 1v2M9 15v2M1 9h2M15 9h2M3.22 3.22l1.41 1.41M13.36 13.36l1.42 1.42M3.22 14.78l1.41-1.41M13.36 4.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-30 flex flex-col"
      style={{
        width: expanded ? "var(--sidebar-expanded)" : "var(--sidebar-collapsed)",
        background: "var(--surface-alt)",
        borderRight: "1px solid var(--border)",
        transition: "width 200ms var(--ease-drawer)",
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {/* Logo */}
      <div
        className="h-14 flex items-center px-4 overflow-hidden flex-shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--text-primary)" }}
          >
            <span className="text-white text-[11px] font-display font-black">m</span>
          </div>
          <span
            className="font-display font-black text-[15px] text-[var(--text-primary)] whitespace-nowrap overflow-hidden"
            style={{
              opacity: expanded ? 1 : 0,
              transform: expanded ? "translateX(0)" : "translateX(-4px)",
              transition: "opacity 150ms var(--ease-out), transform 150ms var(--ease-out)",
            }}
          >
            mundane
          </span>
        </Link>
      </div>

      {/* Main nav */}
      <nav className="flex-1 py-3 flex flex-col gap-0.5 px-2">
        {NAV.map((item) => (
          <NavItem key={item.href} item={item} expanded={expanded} pathname={pathname} />
        ))}
      </nav>

      {/* Bottom nav */}
      <div className="pb-3 flex flex-col gap-0.5 px-2" style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem" }}>
        {BOTTOM_NAV.map((item) => (
          <NavItem key={item.href} item={item} expanded={expanded} pathname={pathname} />
        ))}
      </div>
    </aside>
  );
}

function NavItem({ item, expanded, pathname }) {
  const active = pathname === item.href || pathname.startsWith(item.href + "/");

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] min-w-0 overflow-hidden",
        "transition-colors duration-150",
        active
          ? "bg-[var(--surface)] text-[var(--text-primary)]"
          : "text-[var(--text-secondary)]"
      )}
      style={{
        transitionTimingFunction: "var(--ease-out)",
        transition: "background-color 150ms var(--ease-out), color 150ms var(--ease-out)",
      }}
    >
      <span className="flex-shrink-0">{item.icon}</span>
      <span
        className="text-[13px] font-medium whitespace-nowrap"
        style={{
          opacity: expanded ? 1 : 0,
          transform: expanded ? "translateX(0)" : "translateX(-4px)",
          transition: "opacity 150ms var(--ease-out), transform 150ms var(--ease-out)",
        }}
      >
        {item.label}
      </span>
    </Link>
  );
}
