import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isAdminEnabled, isAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: PageProps) {
  if (!isAdminEnabled()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <h1 className="font-serif text-3xl font-semibold">관리자 페이지가 비활성화되어 있습니다</h1>
        <p className="text-muted-foreground mt-4 text-sm">
          서버에 <code>ADMIN_TOKEN</code> 환경 변수가 설정되지 않았습니다.
        </p>
      </main>
    );
  }

  if (await isAdminSession()) {
    redirect("/admin");
  }

  const { error, next } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">ADMIN</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold">관리자 로그인</h1>
      <p className="text-muted-foreground mt-3 text-sm">
        ADMIN_TOKEN을 입력하면 대시보드에 접근할 수 있습니다.
      </p>
      <form action="/api/admin/login" method="post" className="mt-8 flex flex-col gap-4">
        <input type="hidden" name="next" value={next ?? "/admin"} />
        <Input
          type="password"
          name="token"
          placeholder="ADMIN_TOKEN"
          autoComplete="current-password"
          required
        />
        <Button type="submit" className="bg-[#0066FF] hover:bg-[#0052cc]">
          로그인
        </Button>
        {error === "invalid" && <p className="text-destructive text-sm">잘못된 토큰입니다.</p>}
      </form>
    </main>
  );
}
