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
    const imageDataUrl = typeof body.imageDataUrl === "string" ? body.imageDataUrl : "";
    if (imageDataUrl && apiKey) {
      try {
        const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (match) {
          const ai = new GoogleGenAI({ apiKey });
          const resp = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
              {
                role: "user",
                parts: [
                  { text: "Extract mess menu photo into CSV: date,breakfast,lunch,snacks,dinner (use + between dishes). CSV only." },
                  { inlineData: { mimeType: match[1], data: match[2] } },
                ],
              },
            ],
          });
          const csv = (resp.text ?? "").replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();
          if (csv.includes(",")) {
            return NextResponse.json({ menu: parseMessMenuText(csv, "Hostel B"), engine: "gemini-vision-ocr" });
          }
        }
      } catch {
        // fallback below
      }
    }
    return NextResponse.json({
      menu: parseMessMenuText(text || "2026-12-22,Aloo Paratha+Curd,Rajma+Rice,Samosa,Lauki Chana+Dal"),
      engine: imageDataUrl ? "sandbox-ocr" : "rules",
    });
  }

  return NextResponse.json({ error: `Unknown AI task: ${task}` }, { status: 400 });
}
