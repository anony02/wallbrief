/**
 * Dev-only: send the daily-briefing email to one address via Resend, using
 * sample data (no DB needed). Verifies template rendering + actual delivery.
 *
 *   npx tsx scripts/send-test-email.tsx you@example.com
 *
 * Requires RESEND_API_KEY and RESEND_FROM_EMAIL in .env.local.
 * For a quick test without a verified domain, set:
 *   RESEND_FROM_EMAIL=onboarding@resend.dev
 * and send to the email you signed up to Resend with.
 */
/* eslint-disable no-console -- dev CLI script */
import { config } from "dotenv";
import { Resend } from "resend";

import { DailyBriefing } from "../src/emails/daily-briefing";

config({ path: ".env.local" });
config();

const to = process.argv[2];
if (!to) {
  console.error("Usage: npx tsx scripts/send-test-email.tsx <recipient@email>");
  process.exit(1);
}

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.RESEND_FROM_EMAIL;
if (!apiKey || !from) {
  console.error("Missing RESEND_API_KEY or RESEND_FROM_EMAIL in .env.local");
  process.exit(1);
}

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wallbrief.com";

// Optional 2nd arg: a real subscriber's manage_token so the manage/unsubscribe
// links actually work end-to-end. Falls back to a dummy (>=20 chars).
const manageToken = process.argv[3] ?? "sample-token-please-replace-0000";

async function main(recipient: string, key: string, sender: string) {
  const resend = new Resend(key);
  const { data, error } = await resend.emails.send({
    from: sender,
    to: recipient,
    subject: "2026.06.02 (화) 미국 증시 브리핑 [TEST]",
    react: DailyBriefing({
      formattedDate: "2026.06.02 (화)",
      summary:
        "샘플 브리핑입니다. 연준 발언과 빅테크 실적 기대가 엇갈리며 주요 지수가 혼조세로 마감했습니다.",
      indices: [
        { name: "S&P 500", value: "5,300.21", change: "+0.45%", positive: true },
        { name: "Nasdaq", value: "16,820.10", change: "-0.12%", positive: false },
        { name: "Dow", value: "39,150.33", change: "+0.20%", positive: true },
      ],
      articles: [
        {
          slug: "2026-06-02-1",
          category: "연준",
          title: "연준, 금리 동결 시사… 시장은 9월 인하 기대",
          excerpt: "파월 의장 발언 이후 국채 금리가 소폭 하락했습니다.",
        },
        {
          slug: "2026-06-02-2",
          category: "실적",
          title: "엔비디아 실적 서프라이즈, AI 수요 지속 확인",
          excerpt: "데이터센터 매출이 전년 대비 두 자릿수 성장했습니다.",
        },
      ],
      events: [
        {
          date: "6/17 (수)",
          label: "FOMC 정례회의 · 기준금리 결정",
          isFomc: true,
          session: null,
          estimate: null,
        },
        {
          date: "6/16 (화)",
          label: "AAPL 실적",
          isFomc: false,
          session: "장후",
          estimate: "EPS $1.50 · 매출 $88.5B",
        },
      ],
      briefingUrl: `${base}/archive/2026-06-02`,
      articleUrl: (slug) => `${base}/article/${slug}`,
      manageUrl: `${base}/preferences?token=${manageToken}`,
      unsubscribeUrl: `${base}/unsubscribe?token=${manageToken}`,
    }),
  });

  if (error) {
    console.error("Send failed:", error);
    process.exit(1);
  }
  console.log("Sent:", data);
}

main(to, apiKey, from);
