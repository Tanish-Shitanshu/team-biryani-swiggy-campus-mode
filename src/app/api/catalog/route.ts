import { NextResponse } from "next/server";
import { loadDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const db = loadDatabase();
  const url = new URL(req.url);
  const area = url.searchParams.get("area");
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const vegOnly = url.searchParams.get("veg") === "true";

  const restaurants = db.restaurants.filter((r) => {
    if (area && r.area !== area) return false;
    if (q && !r.name.toLowerCase().includes(q) && !r.cuisines.some((c) => c.toLowerCase().includes(q))) {
      return false;
    }
    return true;
  });

  const menus = db.menus.filter((m) => {
    if (vegOnly && !m.veg) return false;
    if (q && !m.name.toLowerCase().includes(q)) return false;
    return true;
  });

  return NextResponse.json({
    restaurants,
    menus: q || vegOnly ? menus : menus.slice(0, 60),
    totalMenuItems: db.menus.length,
    coupons: db.coupons,
    events: db.events,
    showtimes: db.showtimes,
    shuttle: db.shuttle,
    clubs: db.clubs,
    cityRuns: db.cityRuns,
  });
}
