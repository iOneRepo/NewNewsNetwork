import { NextResponse } from "next/server";
import { generateArticle } from "@/lib/ai/generate";

export async function POST() {
  try {
    const article = await generateArticle();

    if (!article) {
      return NextResponse.json({
        success: true,
        message: "No unprocessed sources available",
        article: null,
      });
    }

    return NextResponse.json({ success: true, article });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
