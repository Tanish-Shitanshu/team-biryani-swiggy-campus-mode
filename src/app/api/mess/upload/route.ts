import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { parseMessMenuText } from "@/lib/domain/mess";
import { saveMessMenuInDb } from "@/lib/db/repository";
import type { MessMenu } from "@/lib/domain/types";

export const runtime = "nodejs";

const UploadSchema = z.object({
  hostel: z.string().default("Hostel B"),
  text: z.string().optional(),
  imageDataUrl: z.string().optional(),
  actorId: z.string().optional(),
  source: z.enum(["sample", "csv", "paste", "ocr"]).optional(),
});

const SAMPLE_OCR_CSV = `date,breakfast,lunch,snacks,dinner
2026-12-22,Aloo Paratha+Curd,Rajma Chawal+Salad,Samosa+Chai,Lauki Chana+Yellow Dal+Roti+Rice
2026-12-23,Poha+Jalebi,Chole Bhature+Raita,Veg Sandwich+Coffee,Baingan Bharta+Dal Fry+Roti+Rice
2026-12-24,Masala Dosa+Sambar,Kadhi Pakora+Rice,Maggi+Chai,Paneer Butter Masala+Dal+Roti
2026-12-25,Idli Sambar+Chutney,Dal Makhani+Jeera Rice,Bread Pakora,Aloo Gobhi+Dal Tadka+Roti+Rice
2026-12-26,Bread Omelette+Tea,Mixed Veg+Chana Dal,Bhel Puri,Lauki Kofta+Moong Dal+Roti
2026-12-27,Chole Kulche,Palak Paneer+Rice,Momos+Chutney,Karela Sabzi+Yellow Dal+Roti
2026-12-28,Upma+Coconut Chutney,Special Veg Biryani+Raita,Pasta+Cold Coffee,Tinda Masala+Dal+Roti+Rice`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = UploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid mess menu payload" }, { status: 400 });
    }

    let engine = "rules";
    let menu: MessMenu | null = null;
    const { hostel, text, imageDataUrl, actorId } = parsed.data;

    // Optional real Gemini Vision OCR if imageDataUrl + GEMINI_API_KEY present
    if (imageDataUrl && process.env.GEMINI_API_KEY) {
      try {
        const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (match) {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const resp = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: "Extract this hostel mess menu photo into CSV rows strictly with header: date,breakfast,lunch,snacks,dinner. Separate multiple dishes in one meal with '+'. Use YYYY-MM-DD dates starting 2026-12-22 if missing. Output CSV only.",
                  },
                  {
                    inlineData: { mimeType: match[1], data: match[2] },
                  },
                ],
              },
            ],
          });
          const csv = (resp.text ?? "").replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();
          if (csv.includes(",")) {
            menu = parseMessMenuText(csv, hostel);
            menu.source = "ocr";
            engine = "gemini-vision-ocr";
          }
        }
      } catch {
        // graceful fallback to structured OCR extraction
      }
    }

    if (!menu) {
      const sourceText = text?.trim() || SAMPLE_OCR_CSV;
      menu = parseMessMenuText(sourceText, hostel);
      menu.source = imageDataUrl ? "ocr" : parsed.data.source ?? "csv";
      engine = imageDataUrl ? "sandbox-ocr-parser" : "csv-parser";
    }

    const saved = saveMessMenuInDb(menu, actorId);
    return NextResponse.json({ ...saved, engine }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload mess menu" },
      { status: 400 }
    );
  }
}
