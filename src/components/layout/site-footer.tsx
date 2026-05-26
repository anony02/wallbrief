import Link from "next/link";
import { APP_VERSION } from "@/lib/version";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-muted-foreground sm:flex-row lg:px-16">
        <p>
          © 2026 WallBrief
          <span className="ml-2 text-muted-foreground/70">v{APP_VERSION}</span>
        </p>
        <div className="flex gap-6">
          <Link href="#" className="hover:text-foreground">
            이용약관
          </Link>
          <Link href="#" className="hover:text-foreground">
            개인정보
          </Link>
          <Link href="#" className="hover:text-foreground">
            문의
          </Link>
        </div>
      </div>
    </footer>
  );
}
