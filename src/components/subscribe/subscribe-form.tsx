"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SubscribeDialogProps = {
  className?: string;
  triggerLabel?: string;
  variant?: "default" | "link";
};

export function SubscribeDialog({
  className,
  triggerLabel = "이메일 구독",
  variant = "default",
}: SubscribeDialogProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "구독에 실패했습니다.");
      setStatus("done");
      setMessage(data.message ?? "구독이 완료되었습니다.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "오류가 발생했습니다.");
    }
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          variant === "link" ? (
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              {triggerLabel}
            </button>
          ) : (
            <Button size="sm" className={cn("bg-[#0066FF] hover:bg-[#0052cc]", className)}>
              {triggerLabel}
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>매일 아침 브리핑 받기</DialogTitle>
          <DialogDescription>
            하루 1회, 미국 증시 핵심 뉴스를 이메일로 받아보세요. 언제든 구독 해지할 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-2">
          <Input
            type="email"
            placeholder="이메일 주소"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={status === "loading"}
          />
          <Button
            type="submit"
            className="bg-[#0066FF] hover:bg-[#0052cc]"
            disabled={status === "loading"}
          >
            {status === "loading" ? "처리 중..." : "무료 구독"}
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
      </DialogContent>
    </Dialog>
  );
}

export function SubscribeInline() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "구독에 실패했습니다.");
      setStatus("done");
      setMessage(data.message ?? "구독이 완료되었습니다.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "오류가 발생했습니다.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex flex-col gap-2 sm:max-w-xs sm:flex-1">
        <Input
          type="email"
          placeholder="이메일 주소"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-11 border-neutral-600 bg-neutral-800 text-white placeholder:text-neutral-500"
        />
        {message && (
          <p className={cn("text-sm", status === "error" ? "text-red-400" : "text-neutral-400")}>
            {message}
          </p>
        )}
      </div>
      <Button
        type="submit"
        className="h-11 shrink-0 bg-[#0066FF] px-6 hover:bg-[#0052cc]"
        disabled={status === "loading"}
      >
        {status === "done" ? "완료!" : status === "error" ? "다시 시도" : "무료 구독"}
      </Button>
    </form>
  );
}
