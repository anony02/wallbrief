"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { DebateGauge } from "@/components/debate/debate-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { VoteCounts } from "@/lib/data/debates";
import type { Debate, DebateSide } from "@/lib/db/schema";
import { formatBriefingDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type DebateViewProps = {
  debate: Debate;
  initialCounts: VoteCounts;
  votable: boolean;
  initialVotedSide: DebateSide | null;
};

type VoteResponse = {
  counts: VoteCounts;
  votedSide: DebateSide;
  alreadyVoted: boolean;
  error?: string;
};

type SideConfig = {
  side: DebateSide;
  label: string;
  argument: string;
  points: string[];
  accent: string;
  border: string;
  Icon: typeof TrendingUp;
};

export function DebateView({ debate, initialCounts, votable, initialVotedSide }: DebateViewProps) {
  const [counts, setCounts] = useState(initialCounts);
  const [votedSide, setVotedSide] = useState<DebateSide | null>(initialVotedSide);
  const [pending, setPending] = useState<DebateSide | null>(null);
  const [error, setError] = useState("");

  const hasVoted = votedSide !== null;

  async function vote(side: DebateSide) {
    if (!votable || hasVoted || pending) return;
    setPending(side);
    setError("");

    try {
      const res = await fetch("/api/debate/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ side }),
      });
      const data = (await res.json()) as VoteResponse;
      if (!res.ok) throw new Error(data.error ?? "투표에 실패했습니다.");
      setCounts(data.counts);
      setVotedSide(data.votedSide);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setPending(null);
    }
  }

  const sides: SideConfig[] = [
    {
      side: "bull",
      label: "낙관 · Bull",
      argument: debate.bullArgument,
      points: debate.bullPoints,
      accent: "text-emerald-500",
      border: "border-emerald-500/30",
      Icon: TrendingUp,
    },
    {
      side: "bear",
      label: "비관 · Bear",
      argument: debate.bearArgument,
      points: debate.bearPoints,
      accent: "text-red-400",
      border: "border-red-400/30",
      Icon: TrendingDown,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">
          BULL vs BEAR · {formatBriefingDate(debate.debateDate)}
        </p>
        <h1 className="text-foreground mt-5 font-serif text-4xl leading-[1.15] font-semibold tracking-tight sm:text-5xl">
          {debate.topic}
        </h1>
        <p className="text-muted-foreground mt-5 text-base leading-relaxed">{debate.context}</p>
        {debate.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {debate.tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-muted-foreground rounded-full font-mono text-[10px]"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="relative mt-12 grid gap-6 lg:grid-cols-2">
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
        >
          <span className="border-background flex size-14 items-center justify-center rounded-full border-4 bg-gradient-to-br from-emerald-500 to-red-400 font-serif text-lg font-bold tracking-tight text-white italic shadow-lg">
            VS
          </span>
        </div>
        {sides.map(({ side, label, argument, points, accent, border, Icon }) => (
          <article
            key={side}
            className={cn(
              "bg-card flex flex-col rounded-lg border p-7 transition-colors",
              border,
              votedSide === side && "ring-offset-background ring-2 ring-offset-2",
              votedSide === side && side === "bull" && "ring-emerald-500",
              votedSide === side && side === "bear" && "ring-red-400",
            )}
          >
            <div className={cn("flex items-center gap-2", accent)}>
              <Icon className="size-5" />
              <h2 className="font-mono text-xs tracking-[0.2em] uppercase">{label}</h2>
            </div>
            <p className="text-foreground/90 mt-4 text-[15px] leading-relaxed whitespace-pre-line">
              {argument}
            </p>
            {points.length > 0 && (
              <ul className="mt-5 space-y-2">
                {points.map((point, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-relaxed">
                    <span
                      className={cn(
                        "mt-2 size-1.5 shrink-0 rounded-full",
                        accent.replace("text-", "bg-"),
                      )}
                    />
                    <span className="text-muted-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            )}
            <Button
              type="button"
              onClick={() => vote(side)}
              disabled={!votable || hasVoted || pending !== null}
              className={cn(
                "mt-7 h-11",
                side === "bull"
                  ? "bg-emerald-500 hover:bg-emerald-600"
                  : "bg-red-400 hover:bg-red-500",
              )}
            >
              {pending === side
                ? "처리 중..."
                : votedSide === side
                  ? "내가 투표한 쪽"
                  : side === "bull"
                    ? "낙관에 투표"
                    : "비관에 투표"}
            </Button>
          </article>
        ))}
      </div>

      {!votable && (
        <p className="text-muted-foreground mt-6 text-sm">
          마감된 토론입니다. 결과만 확인할 수 있어요. 투표는 오늘의 토론에서만 가능합니다.
        </p>
      )}
      {hasVoted && votable && (
        <p className="text-muted-foreground mt-6 text-sm">투표해 주셔서 감사합니다!</p>
      )}
      {error && <p className="text-destructive mt-6 text-sm">{error}</p>}

      <DebateGauge bull={counts.bull} bear={counts.bear} className="mt-10" />
    </section>
  );
}
