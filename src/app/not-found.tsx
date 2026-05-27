import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-muted-foreground font-mono text-sm tracking-widest">404</p>
      <h1 className="mt-4 font-serif text-4xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="text-muted-foreground mt-4">
        요청하신 페이지가 존재하지 않거나 이동되었습니다.
      </p>
      <Link href="/" className="mt-8 text-sm text-[#0066FF] hover:underline">
        ← 홈으로 돌아가기
      </Link>
    </div>
  );
}
