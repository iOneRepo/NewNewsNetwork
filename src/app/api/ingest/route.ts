import { NextResponse } from "next/server";
import { ingest4chan } from "@/lib/sources/fourchan";
import { ingestPumpFun } from "@/lib/sources/pumpfun";
import { ingestTwitter } from "@/lib/sources/twitter";

export async function POST() {
  try {
    const [chanCount, pumpCount, twitterCount] = await Promise.allSettled([
      ingest4chan(),
      ingestPumpFun(),
      ingestTwitter(),
    ]);

    return NextResponse.json({
      success: true,
      ingested: {
        "4chan": chanCount.status === "fulfilled" ? chanCount.value : chanCount.reason?.message,
        pumpfun: pumpCount.status === "fulfilled" ? pumpCount.value : pumpCount.reason?.message,
        twitter: twitterCount.status === "fulfilled" ? twitterCount.value : twitterCount.reason?.message,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
