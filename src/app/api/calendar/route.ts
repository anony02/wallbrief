import { getUpcomingMarketEvents } from "@/lib/services/calendar";

export const runtime = "nodejs";

export async function GET() {
  const events = await getUpcomingMarketEvents();
  return Response.json(
    { events },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    },
  );
}
