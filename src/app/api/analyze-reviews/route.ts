import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { reviews, restaurantName } = await request.json();

    if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
      return NextResponse.json({ error: "Reviews array is required" }, { status: 400 });
    }

    const reviewTexts = reviews
      .map((r: { author_name?: string; text: string; rating?: number }) =>
        `[Rating: ${r.rating}/5] ${r.text}`
      )
      .join("\n\n");

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: "You are a food intelligence engine. Given restaurant reviews, extract every specific dish mentioned and rank them from most recommended to least. For each dish, give a 1-sentence reason pulled from the reviews. Return JSON only, no markdown fences: [{\"dish\": string, \"rank\": number, \"reason\": string, \"sentiment\": \"must-order\" | \"solid\" | \"skip\"}]",
      messages: [
        {
          role: "user",
          content: `Here are reviews for ${restaurantName}:\n\n${reviewTexts}\n\nExtract and rank every specific dish mentioned. Return the JSON array only.`,
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const dishes = JSON.parse(text);

    return NextResponse.json({ dishes });
  } catch (error) {
    console.error("Analyze reviews error:", error);
    return NextResponse.json({ error: "Failed to analyze reviews" }, { status: 500 });
  }
}
