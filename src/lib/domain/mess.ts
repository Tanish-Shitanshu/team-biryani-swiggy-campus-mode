import { DISH_NORMALIZATION_MAP } from "@/lib/ai/lexicon";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import { clamp } from "@/lib/utils";
import type { MealSlot, MessDayMenu, MessMenu, MessRating, Student, TasteTribe } from "./types";

const IGNORED_STAPLES = new Set(["roti", "rice", "steamed rice", "jeera rice", "naan", "puri", "salad", "papad", "pickle", "tea", "coffee", "milk", "curd", "raita", "banana", "coconut chutney"]);

export function normalizeDishName(raw: string): string {
  const clean = raw
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (DISH_NORMALIZATION_MAP[clean]) return DISH_NORMALIZATION_MAP[clean];
  for (const [k, v] of Object.entries(DISH_NORMALIZATION_MAP)) {
    if (clean.includes(k)) return v;
  }
  return clean;
}

export function extractTopDishes(menu: MessMenu, limit = 15): Array<{ dish: string; displayLabel: string; count: number }> {
  const counts = new Map<string, { count: number; display: string }>();
  for (const day of menu.days) {
    const allMeals = [
      ...day.meals.breakfast,
      ...day.meals.lunch,
      ...day.meals.snacks,
      ...day.meals.dinner,
    ];
    for (const raw of allMeals) {
      const norm = normalizeDishName(raw);
      if (!norm || IGNORED_STAPLES.has(norm)) continue;
      const cur = counts.get(norm);
      if (cur) cur.count++;
      else counts.set(norm, { count: 1, display: norm.replace(/\b\w/g, (c) => c.toUpperCase()) });
    }
  }
  return Array.from(counts.entries())
    .map(([dish, info]) => ({ dish, displayLabel: info.display, count: info.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function parseMessMenuText(text: string, hostel = "Hostel B", monthLabel = "Uploaded Menu"): MessMenu {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const days: MessDayMenu[] = [];
  const startDate = new Date("2026-12-22T00:00:00+05:30");

  lines.forEach((line, idx) => {
    // Support CSV: date,breakfast,lunch,snacks,dinner OR pipe/comma format
    const parts = line.split(/[|,;]/).map((p) => p.trim());
    if (idx === 0 && /date|day|breakfast|lunch/i.test(line)) return;
    const d = new Date(startDate.getTime() + days.length * 86400000);
    const fallbackDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const hasDate = /^\d{4}-\d{2}-\d{2}/.test(parts[0] ?? "");
    const date = hasDate ? parts[0] : fallbackDate;
    const offset = hasDate ? 1 : 0;

    const splitItems = (s?: string) =>
      (s ?? "")
        .split(/\+|\/|&/)
        .map((x) => x.trim())
        .filter(Boolean);

    const bf = splitItems(parts[offset]);
    const ln = splitItems(parts[offset + 1]);
    const sn = splitItems(parts[offset + 2]);
    const dn = splitItems(parts[offset + 3]);

    days.push({
      date,
      label: date,
      meals: {
        breakfast: bf.length ? bf : ["Poha", "Tea"],
        lunch: ln.length ? ln : ["Dal Tadka", "Roti"],
        snacks: sn.length ? sn : ["Samosa", "Chai"],
        dinner: dn.length ? dn : ["Lauki Chana", "Roti"],
      },
    });
  });

  return {
    id: `mess_upload_${Date.now()}`,
    hostel,
    monthLabel,
    source: text.includes(",") ? "csv" : "paste",
    days: days.slice(0, 30),
  };
}

export function ratingToNumber(r?: MessRating): number {
  if (r === "love") return 1;
  if (r === "skip") return -1;
  return 0;
}

export function predictSkipProbability(params: {
  student: Student;
  mainDishes: string[];
  isBadWeather: boolean;
  isExamWeek: boolean;
}): { probability: number; triggeredDish?: string; triggeredRating?: MessRating; reason: string } {
  const { student, mainDishes, isBadWeather, isExamWeek } = params;
  let maxDislike = 0;
  let triggeredDish: string | undefined;
  let triggeredRating: MessRating | undefined;

  for (const rawDish of mainDishes) {
    const norm = normalizeDishName(rawDish);
    if (IGNORED_STAPLES.has(norm)) continue;
    const rating = student.messRatings[norm];
    const dislike = rating === "skip" ? 1.0 : rating === "ok" ? 0.4 : 0.0;
    if (dislike > maxDislike) {
      maxDislike = dislike;
      triggeredDish = rawDish;
      triggeredRating = rating;
    } else if (!triggeredDish && rating) {
      triggeredDish = rawDish;
      triggeredRating = rating;
    }
  }

  const p = clamp(
    0.15 +
      0.55 * maxDislike +
      0.1 * (isBadWeather ? 1 : 0) +
      0.1 * (isExamWeek ? 1 : 0) +
      0.1 * (student.histSkipRate - 0.5),
    0,
    1
  );

  const prob = Number(p.toFixed(2));
  const reasonParts: string[] = [];
  if (triggeredDish && triggeredRating === "skip") {
    reasonParts.push(`You marked "${normalizeDishName(triggeredDish)}" as Skip`);
  } else if (triggeredDish && triggeredRating === "love") {
    reasonParts.push(`You marked "${normalizeDishName(triggeredDish)}" as Love`);
  } else {
    reasonParts.push("Neutral mess rating");
  }
  if (isBadWeather) reasonParts.push("Rain/cold boost (+0.10)");
  if (isExamWeek) reasonParts.push("Exam-week stress (+0.10)");

  return {
    probability: prob,
    triggeredDish,
    triggeredRating,
    reason: reasonParts.join(" · "),
  };
}

export function buildMessAlertsForDate(params: {
  students: Student[];
  menu: MessMenu;
  date: string;
  slot?: MealSlot;
  tribes: TasteTribe[];
  isBadWeather: boolean;
  isExamWeek: boolean;
}): {
  day?: MessDayMenu;
  slot: MealSlot;
  alerts: Array<{
    studentId: string;
    probability: number;
    dish: string;
    tribeName: string;
    tribeSkippingCount: number;
    reason: string;
  }>;
  totalPredictedSkips: number;
} {
  const slot: MealSlot = params.slot ?? "dinner";
  const day = params.menu.days.find((d) => d.date === params.date) ?? params.menu.days[0];
  if (!day) return { slot, alerts: [], totalPredictedSkips: 0 };

  const mainDishes = day.meals[slot];
  const predictions = params.students.map((s) => ({
    student: s,
    pred: predictSkipProbability({
      student: s,
      mainDishes,
      isBadWeather: params.isBadWeather,
      isExamWeek: params.isExamWeek,
    }),
  }));

  const skippingSet = new Set(
    predictions
      .filter((p) => p.pred.probability >= DEFAULT_ECONOMICS.MESS_ALERT_THRESHOLD)
      .map((p) => p.student.id)
  );

  const alerts = predictions
    .filter((p) => skippingSet.has(p.student.id))
    .map((p) => {
      const tribe = params.tribes.find((t) => t.memberIds.includes(p.student.id));
      const tribeSkippingCount = tribe
        ? tribe.memberIds.filter((id) => skippingSet.has(id)).length
        : skippingSet.size;
      return {
        studentId: p.student.id,
        probability: p.pred.probability,
        dish: p.pred.triggeredDish ?? mainDishes[0] ?? "Mess Meal",
        tribeName: tribe?.name ?? "Campus Skippers",
        tribeSkippingCount,
        reason: p.pred.reason,
      };
    });

  return {
    day,
    slot,
    alerts,
    totalPredictedSkips: skippingSet.size,
  };
}
