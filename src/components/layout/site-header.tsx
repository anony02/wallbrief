import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SubscribeDialog } from "@/components/subscribe/subscribe-form";
import { formatBriefingDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "오늘의 브리핑" },
  { href: "/archive", label: "아카이브" },
] as const;

type SiteHeaderProps = {
  briefingDate?: string;
  active?: "home" | "archive" | "article";
};

export function SiteHeader({ briefingDate, active = "home" }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-16">
        <div className="flex items-center gap-6 sm:gap-10">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]"
          >
            WallBrief
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm transition-colors hover:text-foreground",
                  (active === "home" && item.href === "/") ||
                    (active === "archive" && item.href === "/archive")
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
            <SubscribeDialog triggerLabel="구독" variant="link" />
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {briefingDate && (
            <span className="hidden font-mono text-xs tracking-wide text-muted-foreground lg:inline">
              {formatBriefingDate(briefingDate)}
            </span>
          )}
          <ThemeToggle />
          <SubscribeDialog className="hidden sm:inline-flex" />
          <MobileNav active={active} />
        </div>
      </div>
    </header>
  );
}
