"use client";

import { useEffect, useState } from "react";

import { PreferencesFields } from "@/components/subscribe/preferences-fields";
import { Button } from "@/components/ui/button";
import { DEFAULT_SUBSCRIBER_PREFERENCES, type SubscriberPreferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";

type LoadStatus = "loading" | "ready" | "missing-token" | "not-found" | "error";
type SaveStatus = "idle" | "saving" | "done" | "error";

type Props = {
  token: string | null;
};

export function PreferencesEditor({ token }: Props) {
  const [loadStatus, setLoadStatus] = useState<LoadStatus>(token ? "loading" : "missing-token");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<SubscriberPreferences>(
    DEFAULT_SUBSCRIBER_PREFERENCES,
  );

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`/api/preferences?token=${encodeURIComponent(token)}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (res.status === 404) {
          setLoadStatus("not-found");
          return;
        }
        if (!res.ok) {
          setLoadStatus("error");
          return;
        }
        const data = (await res.json()) as {
          email: string;
          preferences: SubscriberPreferences;
        };
        if (controller.signal.aborted) return;
        setEmail(data.email);
        setPreferences(data.preferences);
        setLoadStatus("ready");
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadStatus("error");
      }
    })();

    return () => controller.abort();
  }, [token]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaveStatus("saving");
    setMessage("");

    try {
      const res = await fetch(`/api/preferences?token=${encodeURIComponent(token)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "저장에 실패했습니다.");
      setSaveStatus("done");
      setMessage(data.message ?? "환경설정이 저장되었습니다.");
    } catch (err) {
      setSaveStatus("error");
      setMessage(err instanceof Error ? err.message : "오류가 발생했습니다.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <h1 className="font-serif text-3xl font-semibold">구독 환경설정</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          관심 카테고리와 수신 빈도를 변경할 수 있습니다.
        </p>

        {loadStatus === "loading" && (
          <p className="text-muted-foreground mt-8 text-sm">불러오는 중...</p>
        )}

        {loadStatus === "missing-token" && (
          <p className="text-destructive mt-8 text-sm">
            관리 토큰이 없습니다. 구독 확인 이메일의 환경설정 링크를 통해 접속해주세요.
          </p>
        )}

        {loadStatus === "not-found" && (
          <p className="text-destructive mt-8 text-sm">
            유효하지 않은 링크입니다. 다시 시도하거나 재구독해주세요.
          </p>
        )}

        {loadStatus === "error" && (
          <p className="text-destructive mt-8 text-sm">
            환경설정을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.
          </p>
        )}

        {loadStatus === "ready" && (
          <form onSubmit={handleSave} className="mt-8 flex flex-col gap-5">
            {email && (
              <div className="text-muted-foreground text-sm">
                <span className="text-foreground font-medium">{email}</span>
              </div>
            )}

            <PreferencesFields
              value={preferences}
              onChange={setPreferences}
              disabled={saveStatus === "saving"}
            />

            <Button type="submit" disabled={saveStatus === "saving"}>
              {saveStatus === "saving" ? "저장 중..." : "저장"}
            </Button>

            {message && (
              <p
                className={cn(
                  "text-sm",
                  saveStatus === "error" ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {message}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
