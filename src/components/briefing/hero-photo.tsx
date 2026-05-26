import Image from "next/image";

export function HeroPhoto() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 lg:px-16">
      <div className="relative h-72 overflow-hidden rounded-md sm:h-80">
        <Image
          src="/images/hero-nyse.jpg"
          alt="뉴욕 증권거래소 외관"
          fill
          className="object-cover"
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
        />
        <div className="absolute bottom-8 left-6 max-w-md rounded-md bg-card p-6 shadow-lg ring-1 ring-border sm:left-10">
          <p className="font-mono text-[9px] tracking-widest text-muted-foreground">
            FIG. 01 — MARKET CONTEXT
          </p>
          <p className="mt-2 font-serif text-xl font-semibold leading-snug">
            S&P 500, 3개월 최고가
            <br />
            기록 — 기술주 주도
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            지난 4주간 +4.2% 상승. Magnificent 7이 전체 상승의 62% 기여.
          </p>
        </div>
      </div>
    </section>
  );
}
