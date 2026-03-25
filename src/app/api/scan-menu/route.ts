import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    const mediaType = file.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp";

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64,
              },
            },
            {
              type: "text",
              text: 'You are looking at a restaurant menu. Identify every dish you can see. Based on typical popularity, ingredients, and value, rank the top 5 dishes someone should order. Return JSON only, no markdown fences: [{"dish": string, "price": string or null, "reason": string, "rank": number}]',
            },
          ],
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const dishes = JSON.parse(text);

    return NextResponse.json({ dishes });
  } catch (error) {
    console.error("Scan menu error:", error);
    return NextResponse.json({ error: "Failed to scan menu" }, { status: 500 });
  }
}
