import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

type EmptyDebateProps = {
  title?: string;
  description?: string;
};

export function EmptyDebate({
  title = "아직 토론이 없습니다",
  description = "첫 Bull vs Bear 토론이 생성되면 이곳에 표시됩니다. 매일 핫이슈 1개에 대해 AI가 양측 논거를 정리합니다.",
}: EmptyDebateProps) {
  return (
    <>
      <SiteHeader active="debate" />
      <main className="mx-auto max-w-7xl px-6 py-24 lg:px-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">BULL vs BEAR</p>
        <h1 className="text-foreground mt-4 font-serif text-4xl font-semibold sm:text-5xl">
          {title}
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl">{description}</p>
      </main>
      <SiteFooter />
    </>
  );
}
