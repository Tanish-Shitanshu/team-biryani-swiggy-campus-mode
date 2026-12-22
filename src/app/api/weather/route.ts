import { NextResponse } from "next/server";
import { CAMPUS_CONFIG } from "@/config/campus";

export async function GET() {
  try {
    const { lat, lng } = CAMPUS_CONFIG.coordinates;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation,weather_code`,
      { signal: controller.signal, next: { revalidate: 1800 } }
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error("Weather unavailable");
    const json = (await res.json()) as {
      current?: { temperature_2m?: number; precipitation?: number; weather_code?: number };
    };
    const temp = Math.round(json.current?.temperature_2m ?? 19);
    const precip = json.current?.precipitation ?? 0;
    const code = json.current?.weather_code ?? 0;
    const isBadWeather = precip > 0 || code >= 51;
    return NextResponse.json({
      source: "open-meteo",
      tempC: temp,
      condition: isBadWeather ? "Rainy / Chilly" : temp <= 18 ? "Cool Evening" : "Clear & Pleasant",
      isBadWeather,
    });
  } catch {
    return NextResponse.json({
      source: "cached-sample",
      tempC: 17,
      condition: "Chilly Evening",
      isBadWeather: true,
    });
  }
}
