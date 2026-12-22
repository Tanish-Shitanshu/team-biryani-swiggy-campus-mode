import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { parseSpeakPayQuery, parseGroupPrompt } from "@/lib/ai/parser";
import { moderateText } from "@/lib/ai/moderation";
import { parseMessMenuText } from "@/lib/domain/mess";

export async function POST(
  req: Request,
  context: { params: Promise<{ task: string }> }
) {
  const { task } = await context.params;
  const body = (await req.json().catch(() => ({}))) as Record<string, string>;
  const apiKey = process.env.GEMINI_API_KEY;

  if (task === "parse") {
    const query = String(body.query ?? "");
    const fallback = parseSpeakPayQuery(query);
    if (!apiKey) return NextResponse.json({ ...fallback, engine: "rules" });
    try {
      const ai = new GoogleGenAI({ apiKey });
      const resp = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Parse this Indian college student food order into JSON with keys: dishQuery (string), qty (number), maxPrice (number|null), spice ("mild"|"medium"|"spicy"|null), proteinHint (boolean), isUsual (boolean), restaurantHint (string|null). Query: "${query}"`,
      });
      const text = resp.text ?? "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ ...fallback, ...parsed, engine: "gemini" });
      }
    } catch {
      // seamless fallback
    }
    return NextResponse.json({ ...fallback, engine: "rules" });
  }

  if (task === "group") {
    const prompt = String(body.prompt ?? "");
    return NextResponse.json(parseGroupPrompt(prompt));
  }

  if (task === "moderate") {
    return NextResponse.json(moderateText(String(body.text ?? "")));
  }

  if (task === "ocr") {
    const text = String(body.text ?? "");
    return NextResponse.json({
      menu: parseMessMenuText(text || "2026-12-22,Aloo Paratha,Rajma+Rice,Samosa,Lauki Chana+Dal"),
      engine: apiKey ? "gemini-ready" : "rules",
    });
  }

  return NextResponse.json({ error: `Unknown AI task: ${task}` }, { status: 400 });
}
