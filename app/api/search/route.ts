import { NextRequest, NextResponse } from "next/server";
import { searchPublishedArticles } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = await searchPublishedArticles(q);
  return NextResponse.json({ query: q, count: results.length, results });
}
