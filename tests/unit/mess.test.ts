import { describe, it, expect } from "vitest";
import { normalizeDishName, extractTopDishes, parseMessMenuText, buildMessAlertsForDate } from "@/lib/domain/mess";
import { computeTasteTribes } from "@/lib/domain/tribes";
import studentsData from "@/data/seed/students.json";
import messMenuData from "@/data/seed/mess-menu.json";
import type { MessMenu, Student } from "@/lib/domain/types";

const students = studentsData as unknown as Student[];
const messMenu = messMenuData as MessMenu;

describe("Mess Radar, Normalization & Taste Tribes", () => {
  it("normalizes synonyms accurately (ghiya->lauki, baingan->brinjal)", () => {
    expect(normalizeDishName("Ghiya Chana")).toBe("lauki");
    expect(normalizeDishName("Lauki Kofta (Gravy)")).toBe("lauki");
    expect(normalizeDishName("Baingan Bharta")).toBe("brinjal");
    expect(normalizeDishName("Eggplant Masala")).toBe("brinjal");
  });

  it("extracts up to 15 top repeating dishes from monthly menu", () => {
    const top = extractTopDishes(messMenu, 15);
    expect(top.length).toBe(15);
    expect(top[0].count).toBeGreaterThan(0);
  });

  it("parses CSV menu upload cleanly", () => {
    const parsed = parseMessMenuText("date,breakfast,lunch,snacks,dinner\n2026-12-22,Poha+Tea,Rajma+Rice,Samosa,Lauki Chana+Dal");
    expect(parsed.days.length).toBe(1);
    expect(parsed.days[0].meals.dinner[0]).toBe("Lauki Chana");
  });

  it("produces deterministic k-means Taste Tribes across repeated runs", () => {
    const top = extractTopDishes(messMenu, 15).map((d) => d.dish);
    const t1 = computeTasteTribes(students, top, 42);
    const t2 = computeTasteTribes(students, top, 42);
    expect(t1.length).toBeGreaterThanOrEqual(3);
    expect(t1.map((x) => x.name)).toEqual(t2.map((x) => x.name));
    expect(t1.map((x) => x.memberIds)).toEqual(t2.map((x) => x.memberIds));
  });

  it("alerts Riya on Lauki day and NOT Tanish (who Loves Lauki), then alerts Tanish on Brinjal day", () => {
    const top = extractTopDishes(messMenu, 15).map((d) => d.dish);
    const tribes = computeTasteTribes(students, top, 42);

    const laukiDay = buildMessAlertsForDate({
      students,
      menu: messMenu,
      date: "2026-12-22",
      tribes,
      isBadWeather: false,
      isExamWeek: false,
    });
    expect(laukiDay.alerts.some((a) => a.studentId === "riya")).toBe(true);
    expect(laukiDay.alerts.some((a) => a.studentId === "tanish")).toBe(false);

    const brinjalDay = buildMessAlertsForDate({
      students,
      menu: messMenu,
      date: "2026-12-23",
      tribes,
      isBadWeather: false,
      isExamWeek: false,
    });
    expect(brinjalDay.alerts.some((a) => a.studentId === "tanish")).toBe(true);
  });
});
