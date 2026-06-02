import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SubscribeDialog } from "@/components/subscribe/subscribe-form";
import { formatBriefingDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "오늘의 브리핑", key: "home" },
  { href: "/archive", label: "아카이브", key: "archive" },
  { href: "/debate", label: "토론", key: "debate" },
] as const;

type SiteHeaderProps = {
  briefingDate?: string;
  active?: "home" | "archive" | "article" | "debate";
};

export function SiteHeader({ briefingDate, active = "home" }: SiteHeaderProps) {
  return (
    <header className="border-border bg-background border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-16">
        <div className="flex items-center gap-6 sm:gap-10">
          <Link
            href="/"
            aria-label="WallBrief 홈으로 이동"
            className="text-foreground font-serif text-2xl font-semibold tracking-tight sm:text-[28px]"
          >
            WallBrief
          </Link>
          <nav aria-label="메인 메뉴" className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active === item.key ? "page" : undefined}
                className={cn(
                  "hover:text-foreground text-sm transition-colors",
                  active === item.key ? "text-foreground font-semibold" : "text-muted-foreground",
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
            <span className="text-muted-foreground hidden font-mono text-xs tracking-wide lg:inline">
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
