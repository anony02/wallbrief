"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function UnsubscribeForm({ token }: { token: string | null }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleUnsubscribe() {
    if (!token) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch(`/api/unsubscribe?token=${encodeURIComponent(token)}`);
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "구독 해지에 실패했습니다.");
      setStatus("done");
      setMessage(data.message ?? "구독이 해지되었습니다.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "오류가 발생했습니다.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-md">
        <h1 className="font-serif text-3xl font-semibold">구독 해지</h1>

        {token ? (
          <>
            <p className="text-muted-foreground mt-2">
              아래 버튼을 누르면 더 이상 브리핑이 발송되지 않습니다.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-8 w-full"
              onClick={handleUnsubscribe}
              disabled={status === "loading" || status === "done"}
            >
              {status === "loading" ? "처리 중..." : "구독 해지"}
            </Button>
            {message && (
              <p
                className={cn(
                  "mt-3 text-sm",
                  status === "error" ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {message}
              </p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground mt-2">
            유효하지 않은 링크입니다. 브리핑 메일 하단의 구독 해지 링크를 이용해주세요.
          </p>
        )}
      </div>
    </div>
  );
}
