import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

type Status = "success" | "already" | "invalid" | "unavailable";

const COPY: Record<Status, { title: string; description: string }> = {
  success: {
    title: "구독이 확인되었습니다",
    description:
      "매일 아침 7시(KST), 미국 증시의 핵심 뉴스를 AI가 요약해 보내드립니다. 첫 브리핑은 다음 영업일 아침에 도착합니다.",
  },
  already: {
    title: "이미 확인된 구독입니다",
    description: "별도의 조치는 필요하지 않습니다. 다음 브리핑을 기다려 주세요.",
  },
  invalid: {
    title: "확인 링크가 유효하지 않습니다",
    description: "링크가 만료되었거나 잘못되었습니다. 메인 화면에서 다시 구독을 신청해 주세요.",
  },
  unavailable: {
    title: "지금은 확인할 수 없습니다",
    description: "잠시 후 다시 시도해 주세요. 문제가 계속되면 운영자에게 문의해 주세요.",
  },
};

function parseStatus(value: string | undefined): Status {
  if (
    value === "success" ||
    value === "already" ||
    value === "invalid" ||
    value === "unavailable"
  ) {
    return value;
  }
  return "invalid";
}

type PageProps = {
  searchParams: Promise<{ status?: string }>;
};

export const metadata: Metadata = {
  title: "구독 확인",
  description: "WallBrief 이메일 구독 확인 결과 페이지입니다.",
  robots: { index: false, follow: false },
};

export default async function ConfirmedPage({ searchParams }: PageProps) {
  const { status } = await searchParams;
  const state = parseStatus(status);
  const { title, description } = COPY[state];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">WALLBRIEF</p>
        <h1 className="mt-4 font-serif text-3xl font-semibold">{title}</h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{description}</p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href="/">메인으로</Link>}
            className="bg-[#0066FF] hover:bg-[#0052cc]"
          />
          <Link href="/archive" className="text-muted-foreground text-sm hover:underline">
            아카이브 둘러보기
          </Link>
        </div>
      </div>
    </div>
  );
}
