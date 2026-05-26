"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { SubscribeDialog } from "@/components/subscribe/subscribe-form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "오늘의 브리핑" },
  { href: "/archive", label: "아카이브" },
] as const;

type MobileNavProps = {
  active?: "home" | "archive" | "article";
};

export function MobileNav({ active = "home" }: MobileNavProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label="메뉴 열기"
          >
            <Menu className="size-5" />
          </Button>
        }
      />
      <SheetContent side="right" className="w-[min(100vw-2rem,320px)]">
        <SheetHeader>
          <SheetTitle className="font-serif text-left text-2xl font-semibold">
            WallBrief
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4 pb-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-3 text-base transition-colors",
                (active === "home" && item.href === "/") ||
                  (active === "archive" && item.href === "/archive")
                  ? "bg-muted font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-4 border-t border-border pt-4">
            <SubscribeDialog
              triggerLabel="이메일 구독"
              className="w-full justify-center"
            />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
