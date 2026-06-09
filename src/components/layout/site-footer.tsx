import Link from "next/link";

import { APP_VERSION } from "@/lib/version";

export function SiteFooter() {
  return (
    <footer className="border-border border-t">
      <div className="text-muted-foreground mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs sm:flex-row lg:px-16">
        <p>
          © 2026 WallBrief
          <span className="text-muted-foreground/70 ml-2">v{APP_VERSION}</span>
        </p>
        <div className="flex gap-6">
          <Link href="/terms" className="hover:text-foreground">
            이용약관
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            개인정보
          </Link>
          <a href="mailto:calzip.contact@gmail.com" className="hover:text-foreground">
            문의
          </a>
        </div>
      </div>
    </footer>
  );
}
