import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isAdminEnabled, isAdminSession } from "@/lib/admin-auth";
import {
  getBriefingStats,
  getCronStats,
  getRecentCronRuns,
  getRecentSubscribers,
  getSubscriberStats,
} from "@/lib/data/admin";
import { FREQUENCY_LABELS } from "@/lib/preferences";
import { hasDatabase } from "@/lib/env";

export const dynamic = "force-dynamic";

const dateTimeFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatDateTime(value: Date | null): string {
  if (!value) return "—";
  return dateTimeFormatter.format(value);
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.round(seconds % 60);
  return `${minutes}m ${remaining}s`;
}

const STATUS_STYLES: Record<string, string> = {
  success: "bg-emerald-500/10 text-emerald-500",
  failure: "bg-red-500/10 text-red-500",
  skipped: "bg-amber-500/10 text-amber-500",
};

function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] ?? "bg-muted text-muted-foreground";
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${cls}`}>
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card size="sm">
      <CardHeader>
        <p className="text-muted-foreground font-mono text-[11px] tracking-[0.15em] uppercase">
          {label}
        </p>
      </CardHeader>
      <CardContent>
        <p className="font-serif text-3xl font-semibold">{value}</p>
        {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export default async function AdminDashboardPage() {
  if (!isAdminEnabled()) {
    redirect("/admin/login");
  }
  if (!(await isAdminSession())) {
    redirect("/admin/login?next=/admin");
  }

  if (!hasDatabase()) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
        <h1 className="font-serif text-3xl font-semibold">관리자 대시보드</h1>
        <p className="text-muted-foreground mt-4 text-sm">
          DATABASE_URL이 설정되지 않아 통계를 불러올 수 없습니다.
        </p>
      </main>
    );
  }

  const [subscriberStats, briefingStats, cronStats, recentCronRuns, recentSubscribers] =
    await Promise.all([
      getSubscriberStats(),
      getBriefingStats(),
      getCronStats(),
      getRecentCronRuns(10),
      getRecentSubscribers(10),
    ]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">ADMIN</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold">관리자 대시보드</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            구독자, 이메일 전송, cron 실행 현황을 확인합니다.
          </p>
        </div>
        <form action="/api/admin/logout" method="post">
          <Button type="submit" variant="outline" size="sm">
            로그아웃
          </Button>
        </form>
      </div>

      <section aria-labelledby="overview" className="mt-10">
        <h2 id="overview" className="sr-only">
          요약 지표
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="활성 구독자"
            value={subscriberStats.active.toLocaleString()}
            hint={`전체 ${subscriberStats.total.toLocaleString()}명`}
          />
          <StatCard
            label="대기중"
            value={subscriberStats.pending.toLocaleString()}
            hint="이메일 확인 대기"
          />
          <StatCard
            label="이번 주 신규"
            value={subscriberStats.newLast7Days.toLocaleString()}
            hint={`30일 ${subscriberStats.newLast30Days.toLocaleString()}명`}
          />
          <StatCard
            label="누적 브리핑"
            value={briefingStats.total.toLocaleString()}
            hint={briefingStats.latestDate ? `최근 ${briefingStats.latestDate}` : "브리핑 없음"}
          />
        </div>
      </section>

      <section aria-labelledby="subscribers" className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle id="subscribers">구독자 현황</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">활성</dt>
                <dd className="mt-1 font-mono text-lg">
                  {subscriberStats.active.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">대기중</dt>
                <dd className="mt-1 font-mono text-lg">
                  {subscriberStats.pending.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">해지</dt>
                <dd className="mt-1 font-mono text-lg">
                  {subscriberStats.unsubscribed.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">확인 메일 발송</dt>
                <dd className="mt-1 font-mono text-lg">
                  {subscriberStats.confirmationsSent.toLocaleString()}
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-muted-foreground font-mono text-[11px] tracking-[0.15em] uppercase">
                수신 빈도 (활성)
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {(Object.keys(FREQUENCY_LABELS) as Array<keyof typeof FREQUENCY_LABELS>).map(
                  (key) => (
                    <li key={key} className="flex justify-between">
                      <span>{FREQUENCY_LABELS[key]}</span>
                      <span className="font-mono">
                        {subscriberStats.byFrequency[key].toLocaleString()}
                      </span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div>
              <p className="text-muted-foreground font-mono text-[11px] tracking-[0.15em] uppercase">
                인기 카테고리 (활성)
              </p>
              {subscriberStats.topCategories.length === 0 ? (
                <p className="text-muted-foreground mt-2 text-sm">선택된 카테고리가 없습니다.</p>
              ) : (
                <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {subscriberStats.topCategories.map((c) => (
                    <li key={c.category} className="flex justify-between">
                      <span className="capitalize">{c.category}</span>
                      <span className="font-mono">{c.count.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cron 실행</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">성공</dt>
                <dd className="mt-1 font-mono text-lg">{cronStats.success.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">실패</dt>
                <dd className="mt-1 font-mono text-lg">{cronStats.failure.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">스킵</dt>
                <dd className="mt-1 font-mono text-lg">{cronStats.skipped.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">전체</dt>
                <dd className="mt-1 font-mono text-lg">{cronStats.total.toLocaleString()}</dd>
              </div>
            </dl>
            <dl className="grid grid-cols-1 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">마지막 실행</dt>
                <dd className="mt-1 font-mono">{formatDateTime(cronStats.lastRunAt)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">마지막 성공</dt>
                <dd className="mt-1 font-mono">{formatDateTime(cronStats.lastSuccessAt)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="recent-cron" className="mt-10">
        <Card>
          <CardHeader>
            <CardTitle id="recent-cron">최근 Cron 실행 이력</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            {recentCronRuns.length === 0 ? (
              <p className="text-muted-foreground px-4 text-sm">실행 이력이 없습니다.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-muted-foreground border-border border-b text-left font-mono text-[11px] tracking-[0.15em] uppercase">
                    <tr>
                      <th className="px-4 py-2">완료 시각</th>
                      <th className="px-4 py-2">작업</th>
                      <th className="px-4 py-2">상태</th>
                      <th className="px-4 py-2">소요</th>
                      <th className="px-4 py-2">결과 / 오류</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCronRuns.map((run) => {
                      const detail =
                        run.status === "failure"
                          ? run.error
                          : run.result
                            ? JSON.stringify(run.result)
                            : "";
                      return (
                        <tr key={run.id} className="border-border/60 border-b last:border-0">
                          <td className="px-4 py-2 font-mono text-xs">
                            {formatDateTime(run.finishedAt)}
                          </td>
                          <td className="px-4 py-2 font-mono text-xs">{run.job}</td>
                          <td className="px-4 py-2">
                            <StatusBadge status={run.status} />
                          </td>
                          <td className="px-4 py-2 font-mono text-xs">
                            {formatDuration(run.durationMs)}
                          </td>
                          <td className="text-muted-foreground max-w-[420px] truncate px-4 py-2 text-xs">
                            {detail}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="recent-subscribers" className="mt-10">
        <Card>
          <CardHeader>
            <CardTitle id="recent-subscribers">최근 구독자</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            {recentSubscribers.length === 0 ? (
              <p className="text-muted-foreground px-4 text-sm">구독자가 없습니다.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-muted-foreground border-border border-b text-left font-mono text-[11px] tracking-[0.15em] uppercase">
                    <tr>
                      <th className="px-4 py-2">이메일</th>
                      <th className="px-4 py-2">상태</th>
                      <th className="px-4 py-2">가입</th>
                      <th className="px-4 py-2">확인</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSubscribers.map((subscriber) => (
                      <tr
                        key={subscriber.email}
                        className="border-border/60 border-b last:border-0"
                      >
                        <td className="px-4 py-2 font-mono text-xs">{subscriber.email}</td>
                        <td className="px-4 py-2">
                          <StatusBadge status={subscriber.status} />
                        </td>
                        <td className="px-4 py-2 font-mono text-xs">
                          {formatDateTime(subscriber.createdAt)}
                        </td>
                        <td className="px-4 py-2 font-mono text-xs">
                          {formatDateTime(subscriber.confirmedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
