import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

type EmptyBriefingProps = {
  title?: string;
  description?: string;
};

export function EmptyBriefing({
  title = "아직 브리핑이 없습니다",
  description = "첫 브리핑이 생성되면 이곳에 표시됩니다. 매일 오전 7시(KST)에 자동으로 업데이트됩니다.",
}: EmptyBriefingProps) {
  return (
    <>
      <SiteHeader active="home" />
      <main className="mx-auto max-w-7xl px-6 py-24 lg:px-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">
          WALLBRIEF
        </p>
        <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-muted-foreground">{description}</p>
        <p className="mt-6 text-sm text-muted-foreground">
          로컬에서 미리 생성하려면{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            DATABASE_URL
          </code>
          을 설정한 뒤{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            npm run db:push
          </code>
          와 Cron API를 호출하세요.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
