import { NextResponse } from "next/server";
import { publishToTwitter } from "@/lib/twitter/post";

export async function POST() {
  try {
    const count = await publishToTwitter();
    return NextResponse.json({ success: true, tweeted: count });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
