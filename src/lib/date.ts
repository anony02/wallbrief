/** Today's date (YYYY-MM-DD) in the Asia/Seoul timezone — the briefing/debate day. */
export function todayKst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}
