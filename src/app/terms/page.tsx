import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "이용약관",
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16 lg:px-16">
        <h1 className="font-serif text-3xl font-semibold">이용약관</h1>
        <p className="text-muted-foreground mt-2 text-sm">시행일: 2026년 5월 27일</p>

        <div className="text-foreground/90 mt-10 space-y-8 text-[15px] leading-7">
          <section>
            <h2 className="font-semibold">1. 서비스 개요</h2>
            <p className="mt-2">
              WallBrief는 AI가 미국 증시 뉴스를 요약하여 제공하는 무료 브리핑 서비스입니다. 본
              서비스의 콘텐츠는 정보 제공 목적이며, 투자 조언이 아닙니다.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">2. 면책 조항</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>브리핑 내용은 AI가 자동 생성한 요약이며, 정확성·완전성을 보장하지 않습니다.</li>
              <li>
                본 서비스의 정보를 바탕으로 한 투자 결정에 대해 WallBrief는 책임을 지지 않습니다.
              </li>
              <li>시세 데이터는 지연이 있을 수 있습니다.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold">3. 이용 조건</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>서비스 이용은 무료입니다.</li>
              <li>콘텐츠의 무단 복제·재배포를 금지합니다.</li>
              <li>서비스 운영을 방해하는 행위(자동화된 대량 요청 등)를 금지합니다.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold">4. 서비스 변경 및 중단</h2>
            <p className="mt-2">WallBrief는 사전 공지 후 서비스를 변경하거나 중단할 수 있습니다.</p>
          </section>

          <section>
            <h2 className="font-semibold">5. 약관 변경</h2>
            <p className="mt-2">
              본 약관이 변경될 경우 시행일 최소 7일 전에 사이트를 통해 공지합니다.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">6. 문의</h2>
            <p className="mt-2">
              서비스 관련 문의:{" "}
              <a href="mailto:calzip.contact@gmail.com" className="text-[#0066FF] hover:underline">
                calzip.contact@gmail.com
              </a>
            </p>
          </section>
        </div>

        <div className="mt-12">
          <Link href="/" className="text-sm text-[#0066FF] hover:underline">
            ← 홈으로 돌아가기
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
