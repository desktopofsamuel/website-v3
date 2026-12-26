import { NextResponse } from "next/server";
import { readingFeed } from "../../../lib/reading-feed.cjs";

export async function GET() {
  const books = await readingFeed(async (url: string) => {
    const response = await fetch(url, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml, */*" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  });

  return NextResponse.json(books, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
