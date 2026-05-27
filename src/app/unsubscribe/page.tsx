"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function UnsubscribePage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch(`/api/unsubscribe?email=${encodeURIComponent(email)}`);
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
        <p className="text-muted-foreground mt-2">
          구독에 사용한 이메일 주소를 입력하면 브리핑 발송이 중단됩니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
          <Input
            type="email"
            placeholder="이메일 주소"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={status === "loading" || status === "done"}
          />
          <Button
            type="submit"
            variant="outline"
            disabled={status === "loading" || status === "done"}
          >
            {status === "loading" ? "처리 중..." : "구독 해지"}
          </Button>
          {message && (
            <p
              className={cn(
                "text-sm",
                status === "error" ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
