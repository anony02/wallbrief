import { hasDatabase } from "@/lib/env";

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  let items = "";

  if (hasDatabase()) {
    const { listArchiveBriefings } = await import("@/lib/data/briefings");
    const briefings = await listArchiveBriefings();

    items = briefings
      .slice(0, 20)
      .map(
        (b) => `    <item>
      <title>${escapeXml(b.summary.slice(0, 100))}</title>
      <link>${baseUrl}/archive?filter=${b.briefingDate}</link>
      <pubDate>${new Date(b.briefingDate).toUTCString()}</pubDate>
      <description>${escapeXml(b.summary)}</description>
    </item>`,
      )
      .join("\n");
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>WallBrief</title>
    <link>${baseUrl}</link>
    <description>하루 1회, 미국 증시 핵심 뉴스를 AI가 요약해 전달합니다.</description>
    <language>ko</language>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
