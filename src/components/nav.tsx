"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Eye,
  ScrollText,
  Plane,
  Search,
  GitPullRequest,
} from "lucide-react";

const links = [
  { href: "/ops", label: "Ops", icon: LayoutDashboard },
  { href: "/findings", label: "Findings", icon: Search },
  { href: "/proposals", label: "Proposals", icon: GitPullRequest },
  { href: "/daily", label: "Daily", icon: Newspaper },
  { href: "/visibility", label: "Visibility", icon: Eye },
  { href: "/logs", label: "Logs", icon: ScrollText },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-primary/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <Plane className="w-5 h-5 text-accent-blue" />
          <span className="font-display text-xl text-white tracking-wide">
            30x SEO
          </span>
          <span className="text-muted text-xs tracking-widest uppercase hidden sm:inline">
            Agent Dashboard
          </span>
        </Link>

        {/* Nav Links */}
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-colors ${
                  active
                    ? "bg-accent-blue/15 text-accent-blue"
                    : "text-muted hover:text-white hover:bg-card"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
