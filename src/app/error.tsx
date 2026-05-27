"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-muted-foreground font-mono text-sm tracking-widest">오류 발생</p>
      <h1 className="mt-4 font-serif text-4xl font-semibold">문제가 발생했습니다</h1>
      <p className="text-muted-foreground mt-4">잠시 후 다시 시도해주세요.</p>
      <button onClick={reset} className="mt-8 text-sm text-[#0066FF] hover:underline">
        다시 시도
      </button>
    </div>
  );
}
