import { fetchMarketSnapshot } from "@/lib/services/finnhub";

export const runtime = "nodejs";

export async function GET() {
  const snapshot = await fetchMarketSnapshot();
  return Response.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
    },
  });
}
