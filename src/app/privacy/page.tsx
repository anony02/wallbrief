import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16 lg:px-16">
        <h1 className="font-serif text-3xl font-semibold">개인정보 처리방침</h1>
        <p className="text-muted-foreground mt-2 text-sm">시행일: 2026년 5월 27일</p>

        <div className="text-foreground/90 mt-10 space-y-8 text-[15px] leading-7">
          <section>
            <h2 className="font-semibold">1. 수집하는 개인정보</h2>
            <p className="mt-2">
              WallBrief는 이메일 구독 서비스 제공을 위해 <strong>이메일 주소</strong>만을
              수집합니다. 그 외 개인정보는 수집하지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">2. 수집 목적</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>일일 미국 증시 브리핑 이메일 발송</li>
              <li>서비스 관련 중요 공지 전달</li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold">3. 보유 및 이용 기간</h2>
            <p className="mt-2">
              구독 해지 요청 시 즉시 삭제합니다. 별도 요청이 없는 경우 구독 상태가 유지되는 동안
              보관합니다.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">4. 제3자 제공</h2>
            <p className="mt-2">
              수집된 이메일 주소는 이메일 발송 서비스(Resend)를 통해서만 처리되며, 그 외 제3자에게
              제공하지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">5. 이용자의 권리</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>언제든 구독을 해지하여 개인정보 삭제를 요청할 수 있습니다.</li>
              <li>
                개인정보 관련 문의:{" "}
                <a
                  href="mailto:calzip.contact@gmail.com"
                  className="text-[#0066FF] hover:underline"
                >
                  calzip.contact@gmail.com
                </a>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold">6. 처리방침 변경</h2>
            <p className="mt-2">
              본 방침이 변경될 경우 시행일 최소 7일 전에 사이트를 통해 공지합니다.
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
